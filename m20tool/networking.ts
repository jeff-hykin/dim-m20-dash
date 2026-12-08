// `m20tool networking-manager`: DimOS Desktop's networking override on GOS (~/.dimos/networking/manager runs it; the
// contract is dimos-desktop's docs/networking_manager.md). GOS has no Wi-Fi card: the dog's Wi-Fi is AOS's wlan0, so
// on GOS this runs the same command on AOS over ssh, and on AOS (--local) it reads and drives NetworkManager there
// beside network-safety, which keeps deciding (saved networks never autoconnect; the hotspot fallback stays).
//   status | list | scan                      anyone, read-only: one JSON object on stdout
//   connect <ssid> [--password-stdin] [--hidden] | forget <ssid> | priority <ssid> <n>    as root on AOS (sudo -S)
// A failure exits non-zero with a plain reason as the last stderr line. The Wi-Fi password only ever travels on stdin
// (ssh's, then a 0600 file the root copy reads and deletes at once, then nmcli's edit mode), never a command line.
import { readText } from "./board.ts"
import { AOS_IP, BOARD_PASSWORD, USER } from "./dog.ts"
import { compiled } from "./install.ts"
import { type Board, run as onBoard } from "./remote.ts"

/** network-safety's config on AOS: its iface, hotspot connection and join timeout are this tool's too */
const NETWORK_SAFETY_CONFIG = "/home/user/readme/network_safety/config.json"
/** one connect at a time, and one that outlives a dropped ssh (it always restarts network-safety) */
const CONNECT_UNIT = "m20tool-networking-connect"
export const USAGE =
    "usage: manager status | list | scan | connect <ssid> [--password-stdin] [--hidden] | forget <ssid> | priority <ssid> <n>"

const AOS: Board = { name: "AOS", target: `${USER}@${AOS_IP}`, sharedAddress: true }

/** a reason for the person holding the phone */
class Refused extends Error {}

type Params = { command: string; ssid?: string; password?: string; hidden?: boolean; priority?: number }

const decoder = new TextDecoder()
const lastLine = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean).pop() ?? ""
const quote = (word: string) => /^[\w@%+=:,./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'`
// M20_TEST_ROOT (tests only): a fake board, nothing to be root for
const isRoot = () => Deno.uid() === 0 || !!Deno.env.get("M20_TEST_ROOT")

/** this program again (the compiled m20tool, or main.ts under deno) */
const self = () =>
    compiled()
        ? [Deno.execPath()]
        : [Deno.execPath(), "run", "-A", "--unstable-net", new URL("./main.ts", import.meta.url).pathname]

/** a command's exit code and whole output (stdout untrimmed: nmcli -g gives one line per field, empty ones too) */
async function run(argv: string[], stdin?: string) {
    try {
        const child = new Deno.Command(argv[0], {
            args: argv.slice(1),
            stdin: stdin === undefined ? "null" : "piped",
            stdout: "piped",
            stderr: "piped",
        }).spawn()
        if (stdin !== undefined) {
            const writer = child.stdin.getWriter()
            await writer.write(new TextEncoder().encode(stdin))
            await writer.close()
        }
        const out = await child.output()
        return { code: out.code, stdout: decoder.decode(out.stdout), stderr: decoder.decode(out.stderr) }
    } catch {
        return { code: 127, stdout: "", stderr: `${argv[0]} isn't installed on AOS` }
    }
}

/** nmcli's output; a failure is a Refused with nmcli's own last words */
async function nmcli(args: string[], stdin?: string): Promise<string> {
    const result = await run(["nmcli", ...args], stdin)
    if (result.code !== 0) {
        const why = lastLine(result.stderr) || lastLine(result.stdout) || `exit ${result.code}`
        throw new Refused(result.code === 127 ? why : `NetworkManager on AOS: ${why.replace(/^Error: /, "")}`)
    }
    return result.stdout.replace(/\n$/, "")
}

/** `-t -e yes` fields: split on ":" that isn't escaped, then unescape */
export function terseFields(line: string): string[] {
    const fields = [""]
    for (let i = 0; i < line.length; i++) {
        if (line[i] === "\\" && i + 1 < line.length) {
            fields[fields.length - 1] += line[++i]
        } else if (line[i] === ":") {
            fields.push("")
        } else {
            fields[fields.length - 1] += line[i]
        }
    }
    return fields
}

/** network-safety's settings (its defaults when it has no config: wlan0, the factory hotspot myap50G) */
function safety(): { iface: string; apConnection: string; joinTimeoutSeconds?: number } {
    let config: Record<string, unknown> = {}
    try {
        config = JSON.parse(readText(NETWORK_SAFETY_CONFIG) ?? "{}")
    } catch {
        // network-safety rewrites a config it can't read; its defaults below
    }
    return {
        iface: typeof config.iface === "string" ? config.iface : "wlan0",
        apConnection: typeof config.apConnection === "string" ? config.apConnection : "myap50G",
        joinTimeoutSeconds: typeof config.joinTimeoutSeconds === "number" ? config.joinTimeoutSeconds : undefined,
    }
}

async function wlan(iface: string) {
    const out = await nmcli(["-e", "no", "-g", "GENERAL.STATE,GENERAL.CONNECTION", "device", "show", iface]).catch(
        (error) => {
            throw new Refused(
                /not found/i.test(error.message) ? `AOS has no Wi-Fi device ${iface}` : error.message,
            )
        },
    )
    const [state = "", connection = ""] = out.split("\n")
    return { connected: state.startsWith("100"), connection: connection.trim() }
}

/** one connection's fields, in order (empty when unset: `-g` skips a setting the profile doesn't have, so `-t -f`) */
async function fields(name: string, wanted: string[], secrets = false): Promise<string[]> {
    const out = await nmcli([
        ...(secrets ? ["-s"] : []),
        "-t",
        "-e",
        "no",
        "-f",
        wanted.join(","),
        "connection",
        "show",
        name,
    ])
    const lines = out.split("\n")
    return wanted.map((field) =>
        (lines.find((line) => line.startsWith(`${field}:`)) ?? "").slice(field.length + 1).trim()
    )
}

/** the saved Wi-Fi profiles, the hotspot's aside */
async function profiles(apConnection: string): Promise<string[]> {
    return (await nmcli(["-t", "-e", "yes", "-f", "NAME,TYPE", "connection", "show"])).split("\n").filter(Boolean)
        .map(terseFields).filter(([name, type]) => type === "802-11-wireless" && name !== apConnection)
        .map(([name]) => name)
}

async function profilesFor(ssid: string, apConnection: string): Promise<string[]> {
    const found = []
    for (const name of await profiles(apConnection)) {
        if ((await fields(name, ["802-11-wireless.ssid"]))[0] === ssid) {
            found.push(name)
        }
    }
    return found
}

/** a saved profile's key-mgmt as the contract's security */
const savedSecurity = (keyMgmt: string): string =>
    ({ "": "open", owe: "open", none: "WEP", "wpa-psk": "WPA2", sae: "WPA3", "wpa-eap": "enterprise" })[keyMgmt] ??
        (keyMgmt === "ieee8021x" ? "enterprise" : keyMgmt)

/** a scan's SECURITY column ("WPA1 WPA2", "WPA2 802.1X", "", ...) as the contract's security */
export function seenSecurity(security: string): string {
    return security.includes("802.1X")
        ? "enterprise"
        : security.includes("WPA3")
        ? "WPA3"
        : security.includes("WPA2")
        ? "WPA2"
        : security.includes("WPA")
        ? "WPA"
        : security.includes("WEP")
        ? "WEP"
        : "open"
}

/** tailscale online, network-safety's own test for internet; null when tailscale isn't running here */
async function internet(): Promise<boolean | null> {
    const { stdout } = await run(["tailscale", "status", "--json"])
    try {
        const status = JSON.parse(stdout)
        return status.BackendState === "Running" ? status.Self?.Online === true : null
    } catch {
        // tailscale isn't installed here, or said nothing readable
        return null
    }
}

async function address(iface: string): Promise<string | null> {
    const first = (await nmcli(["-e", "no", "-g", "IP4.ADDRESS", "device", "show", iface]).catch(() => "")).split(
        /[\n|]/,
    )[0].trim()
    return first ? first.split("/")[0] : null
}

async function status() {
    const { iface, apConnection } = safety()
    const now = await wlan(iface)
    const base = { available: true, interface: iface, hotspot: false }
    if (now.connected && now.connection === apConnection) {
        const [hotspot] = await fields(apConnection, ["802-11-wireless.ssid"]).catch(() => [""])
        // the dog's own hotspot: AOS has no uplink then
        return {
            ...base,
            connected: false,
            internet: false,
            kind: null,
            ssid: null,
            ip: null,
            hotspot: true,
            hotspot_ssid: hotspot || null,
        }
    }
    if (!now.connected || !now.connection) {
        return { ...base, connected: false, internet: false, kind: null, ssid: null, ip: null }
    }
    const [ssid] = await fields(now.connection, ["802-11-wireless.ssid"]).catch(() => [now.connection])
    return {
        ...base,
        connected: true,
        internet: await internet(),
        kind: "wifi",
        ssid: ssid || now.connection,
        ip: await address(iface),
    }
}

async function known() {
    const { apConnection } = safety()
    const bySsid = new Map<string, { ssid: string; priority: number; has_password: boolean; security: string }>()
    for (const name of await profiles(apConnection)) {
        const [ssid, keyMgmt, pskFlags, priority] = await fields(name, [
            "802-11-wireless.ssid",
            "802-11-wireless-security.key-mgmt",
            "802-11-wireless-security.psk-flags",
            "connection.autoconnect-priority",
        ])
        if (!ssid) {
            continue
        }
        // psk-flags 0: NetworkManager keeps the password itself (other flags: an agent asks, or none was saved)
        const hasPassword = ["wpa-psk", "sae"].includes(keyMgmt) ? parseInt(pskFlags) === 0 : keyMgmt === "none"
        const entry = {
            ssid,
            priority: parseInt(priority) || 0,
            has_password: hasPassword,
            security: savedSecurity(keyMgmt),
        }
        const other = bySsid.get(ssid)
        if (!other || entry.priority > other.priority) {
            bySsid.set(ssid, entry)
        }
    }
    return {
        known: [...bySsid.values()].sort((a, b) => b.priority - a.priority || a.ssid.localeCompare(b.ssid)),
    }
}

async function scan() {
    const { iface, apConnection } = safety()
    const out = await nmcli([
        "-t",
        "-e",
        "yes",
        "-f",
        "SIGNAL,SECURITY,SSID",
        "device",
        "wifi",
        "list",
        "ifname",
        iface,
        "--rescan",
        "no",
    ])
    const seen = out.split("\n").filter(Boolean).map(terseFields).map(([signal, security, ssid]) => ({
        ssid: ssid ?? "",
        signal: Math.max(0, Math.min(100, parseInt(signal) || 0)),
        security: seenSecurity(security ?? ""),
    })).filter((network) => network.ssid)
    seen.sort((a, b) => b.signal - a.signal || a.ssid.localeCompare(b.ssid))
    const networks = seen.filter((network, i) => seen.findIndex((other) => other.ssid === network.ssid) === i)
    // a fresh list for next time, not waited for; never while hosting the hotspot (a scan takes the one radio off
    // its channel, under whoever is on it: the handheld controller, a phone)
    const now = await wlan(iface).catch(() => null)
    if (now && !(now.connected && now.connection === apConnection)) {
        try {
            new Deno.Command("nmcli", {
                args: ["device", "wifi", "rescan", "ifname", iface],
                stdin: "null",
                stdout: "null",
                stderr: "null",
            }).spawn().unref()
        } catch {
            // no nmcli: the listing above already said so
        }
    }
    return { networks }
}

/** nmcli's reason a connection didn't come up, for a phone */
function joinFailure(ssid: string, error: string, gavePassword: boolean): string {
    if (/secrets were required|no secrets|802-1x supplicant|\(7\)|\(8\)/i.test(error)) {
        return gavePassword ? `${ssid} refused the password` : `${ssid} needs a password`
    }
    if (/no network with ssid/i.test(error)) {
        return `${ssid} isn't in range`
    }
    if (/ip configuration could not be reserved|\(5\)/i.test(error)) {
        return `${ssid}: no IP address (its DHCP didn't answer)`
    }
    if (/timeout|timed out/i.test(error)) {
        return `${ssid}: not connected in time`
    }
    return `${ssid}: ${error}`
}

/** sets (or with null, removes) a profile's WPA password through nmcli's edit mode: the password only on its stdin */
async function setPassword(name: string, password: string | null, keyMgmt = "wpa-psk") {
    const lines = password === null
        ? ["remove 802-11-wireless-security"]
        : [`set 802-11-wireless-security.key-mgmt ${keyMgmt}`, `set 802-11-wireless-security.psk ${password}`]
    await nmcli(["connection", "edit", "id", name], [...lines, "save persistent", "quit", ""].join("\n"))
}

/** a name for a new profile, like setup's aos/wifi step */
const profileName = (ssid: string) => `m20tool-${ssid.replace(/[^\w.-]/g, "_")}`

/** Joins `ssid` on AOS (root): network-safety is stopped around the join and always started again after, so it
 * adopts the new network (it keeps a client link it finds at start) or falls back as it always does. */
async function connect(p: Params) {
    const { iface, apConnection, joinTimeoutSeconds } = safety()
    const ssid = p.ssid ?? ""
    const password = p.password ?? ""
    if (!ssid || new TextEncoder().encode(ssid).length > 32) {
        throw new Refused("a network name is 1 to 32 bytes")
    }
    if (password && !(password.length >= 8 && password.length <= 63)) {
        throw new Refused("a WPA password is 8 to 63 characters")
    }
    const [hotspot] = await fields(apConnection, ["802-11-wireless.ssid"]).catch(() => [""])
    if (ssid === hotspot) {
        throw new Refused(`${ssid} is the dog's own hotspot: network-safety brings it up by itself`)
    }
    let [name] = await profilesFor(ssid, apConnection)
    let created = false
    let previousSecurity: { keyMgmt: string; psk: string } | null = null
    if (!name) {
        if (!password) {
            const seen = (await scan()).networks.find((network) => network.ssid === ssid)
            if (seen && seen.security !== "open") {
                throw new Refused(`${ssid} needs a password`)
            }
            if (!seen && !p.hidden) {
                throw new Refused(`${ssid} isn't in range`)
            }
        }
        name = profileName(ssid)
        await nmcli([
            "connection",
            "add",
            "type",
            "wifi",
            "ifname",
            iface,
            "con-name",
            name,
            "ssid",
            ssid,
            "connection.autoconnect",
            "no",
            ...(p.hidden ? ["802-11-wireless.hidden", "yes"] : []),
        ])
        created = true
    } else if (password) {
        const [keyMgmt, psk] = await fields(
            name,
            ["802-11-wireless-security.key-mgmt", "802-11-wireless-security.psk"],
            true,
        )
        previousSecurity = { keyMgmt, psk }
    }
    // network-safety alone decides when to join a saved network
    await nmcli(["connection", "modify", name, "connection.autoconnect", "no"])
    if (password) {
        await setPassword(name, password)
    }
    const before = await wlan(iface)
    if (before.connected && before.connection === name) {
        return { ip: await address(iface) }
    }
    const safetyRan = (await run(["systemctl", "is-active", "--quiet", "network-safety"])).code === 0
    if (safetyRan) {
        // its ExecStopPost puts the hotspot up unless it is already
        await run(["systemctl", "stop", "network-safety"])
    }
    try {
        const up = await run([
            "nmcli",
            ...(joinTimeoutSeconds ? ["--wait", String(joinTimeoutSeconds)] : []),
            "connection",
            "up",
            name,
            "ifname",
            iface,
        ])
        const after = await wlan(iface).catch(() => ({ connected: false, connection: "" }))
        if (up.code === 0 && after.connected && after.connection === name) {
            return { ip: await address(iface) }
        }
        const why = joinFailure(
            ssid,
            (lastLine(up.stderr) || lastLine(up.stdout)).replace(/^Error: /, ""),
            !!password,
        )
        if (created) {
            await run(["nmcli", "connection", "delete", name])
        } else if (previousSecurity) {
            await setPassword(
                name,
                previousSecurity.keyMgmt ? previousSecurity.psk : null,
                previousSecurity.keyMgmt || undefined,
            ).catch(() => {})
        }
        const previous = before.connected && before.connection !== apConnection ? before.connection : ""
        let back = ""
        if (previous) {
            const again = await run(["nmcli", "connection", "up", previous, "ifname", iface])
            back = again.code === 0 ? `; back on ${previous}` : `; ${previous} didn't come back`
        }
        throw new Refused(`${why}${back}`)
    } finally {
        if (safetyRan) {
            await run(["systemctl", "start", "network-safety"])
        }
    }
}

async function forget(p: Params) {
    const { apConnection } = safety()
    const names = await profilesFor(p.ssid ?? "", apConnection)
    if (!names.length) {
        throw new Refused(`no saved network ${p.ssid}`)
    }
    // the network in use goes down with it; network-safety then tries the others, else the hotspot
    for (const name of names) {
        await nmcli(["connection", "delete", name])
    }
    return {}
}

async function priority(p: Params) {
    const { apConnection } = safety()
    const n = p.priority ?? NaN
    // NetworkManager's range for connection.autoconnect-priority
    if (!Number.isInteger(n) || n < -999 || n > 999) {
        throw new Refused("a priority is a whole number from -999 to 999")
    }
    const names = await profilesFor(p.ssid ?? "", apConnection)
    if (!names.length) {
        throw new Refused(`no saved network ${p.ssid}`)
    }
    for (const name of names) {
        await nmcli([
            "connection",
            "modify",
            name,
            "connection.autoconnect-priority",
            String(n),
            "connection.autoconnect",
            "no",
        ])
    }
    return {}
}

const WRITES = ["connect", "forget", "priority"]

/** argv -> the request; null: not a valid one */
export function parse(args: string[]): Params | null {
    const words = args.filter((arg) => !arg.startsWith("--"))
    const flags = args.filter((arg) => arg.startsWith("--"))
    const [command, ssid, n] = words
    const known = (allowed: string[]) => flags.every((flag) => allowed.includes(flag))
    if (["status", "list", "scan"].includes(command) && words.length === 1 && known([])) {
        return { command }
    }
    if (command === "connect" && words.length === 2 && known(["--password-stdin", "--hidden"])) {
        return { command, ssid, hidden: flags.includes("--hidden") }
    }
    if (command === "forget" && words.length === 2 && known([])) {
        return { command, ssid }
    }
    if (command === "priority" && words.length === 3 && known([]) && /^-?\d+$/.test(n)) {
        return { command, ssid, priority: Number(n) }
    }
    return null
}

async function perform(p: Params): Promise<unknown> {
    switch (p.command) {
        case "status":
            return await status()
        case "list":
            return await known()
        case "scan":
            return await scan()
        case "connect":
            return await connect(p)
        case "forget":
            return await forget(p)
        default:
            return await priority(p)
    }
}

/** a write as root: the request (password included) in a 0600 file the root copy reads and deletes, its answer in
 * another; a connect runs as its own systemd unit, so it finishes (network-safety started again) if ssh drops */
async function asRoot(p: Params): Promise<unknown> {
    const input = Deno.makeTempFileSync({ prefix: "m20tool-net-in-" })
    const result = Deno.makeTempFileSync({ prefix: "m20tool-net-out-" })
    try {
        Deno.chmodSync(input, 0o600)
        Deno.writeTextFileSync(input, JSON.stringify(p))
        const argv = [...self(), "networking-manager", "--local", "--input", input, "--result", result]
        const unit = p.command === "connect"
            ? ["systemd-run", "--quiet", "--wait", "--collect", `--unit=${CONNECT_UNIT}`, ...argv]
            : argv
        const done = isRoot() ? await run(unit) : await run(["sudo", "-S", "-p", "", ...unit], `${BOARD_PASSWORD}\n`)
        let answer: { ok?: unknown; error?: string } = {}
        try {
            answer = JSON.parse(Deno.readTextFileSync(result) || "{}")
        } catch {
            // nothing written: it didn't get that far
        }
        if (answer.error) {
            throw new Refused(answer.error)
        }
        if (answer.ok !== undefined) {
            return answer.ok
        }
        const why = lastLine(done.stderr)
        if (/already exists|already loaded/i.test(why)) {
            throw new Refused("already connecting to a network: wait for it to finish")
        }
        if (/incorrect password|a password is required|not in the sudoers/i.test(why)) {
            throw new Refused("sudo on AOS refused the board password")
        }
        throw new Refused(`the change on AOS didn't finish${why ? `: ${why}` : ` (exit ${done.code})`}`)
    } finally {
        for (const path of [input, result]) {
            try {
                Deno.removeSync(path)
            } catch {
                // the root copy already removed it
            }
        }
    }
}

/** AOS's side: reads run here; writes re-run as root (or are that root copy, given --input) */
async function local(args: string[]): Promise<number> {
    const flag = (name: string) => {
        const at = args.indexOf(name)
        return at >= 0 ? args.splice(at, 2)[1] : undefined
    }
    const inputFile = flag("--input")
    const resultFile = flag("--result")
    if (inputFile && resultFile) {
        const p: Params = JSON.parse(Deno.readTextFileSync(inputFile))
        Deno.removeSync(inputFile)
        let answer: unknown
        try {
            answer = { ok: await perform(p) }
        } catch (error) {
            answer = { error: (error as Error).message }
        }
        Deno.writeTextFileSync(resultFile, JSON.stringify(answer))
        return 0
    }
    const p = parse(args)
    if (!p) {
        console.error(USAGE)
        return 2
    }
    if (args.includes("--password-stdin")) {
        p.password = (await new Response(Deno.stdin.readable).text()).split("\n")[0].replace(/\r$/, "")
    }
    try {
        console.log(JSON.stringify(WRITES.includes(p.command) ? await asRoot(p) : await perform(p)))
        return 0
    } catch (error) {
        console.error(error instanceof Refused ? error.message : `unexpected: ${(error as Error).message}`)
        return 1
    }
}

/** GOS's side: the same command on AOS, the password on ssh's stdin */
async function onAos(args: string[]): Promise<number> {
    if (!parse(args)) {
        console.error(USAGE)
        return 2
    }
    const stdinText = args.includes("--password-stdin")
        ? (await new Response(Deno.stdin.readable).text()).split("\n")[0] + "\n"
        : ""
    const command = ["m20tool", "networking-manager", "--local", ...args].map(quote).join(" ")
    const result = await onBoard(AOS, command, { stdinText })
    if (result.stdout) {
        console.log(result.stdout)
    }
    if (result.code === 255) {
        console.error(`can't reach AOS (${AOS_IP}) over ssh: ${lastLine(result.stderr) || "no answer"}`)
        return 1
    }
    if (result.code === 127 || (result.code === 2 && !result.stderr.includes("usage: manager"))) {
        // no m20tool there, or one from before networking-manager (its CLI says "unknown command")
        console.error("AOS's m20tool is missing or too old for this: run m20tool install-on-dog")
        return 1
    }
    if (result.stderr) {
        console.error(result.stderr)
    }
    return result.code
}

/** `m20tool networking-manager [--local] <command>` */
export async function networkingManager(args: string[]): Promise<number> {
    const at = args.indexOf("--local")
    if (at >= 0) {
        args.splice(at, 1)
        return await local(args)
    }
    return await onAos(args)
}
