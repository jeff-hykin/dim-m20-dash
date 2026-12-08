// `m20tool networking-manager`: DimOS Desktop's networking override on GOS, AOS's Wi-Fi and GOS's dongle as two cards (README: Desktop's Wi-Fi page)
import { at, exists, readText } from "./board.ts"
import { AOS_IP, BOARD_PASSWORD, USER } from "./dog.ts"
import { compiled } from "./install.ts"
import { type Board, run as onBoard } from "./remote.ts"

/** network-safety's config on AOS: its iface, hotspot connection and join timeout are this tool's too */
const NETWORK_SAFETY_CONFIG = "/home/user/readme/network_safety/config.json"
/** one connect at a time, and one that outlives a dropped ssh (it always restarts network-safety) */
const CONNECT_UNIT = "m20tool-networking-connect"
/** where the dongle's driver writes its Wi-Fi Direct group (rtl8851bu go mode) */
const DONGLE_GO_STATE = "/run/rtl8851bu.go.json"
/** the dongle's tun interface in run (client) mode */
const DONGLE_TUN = "rtwlan0"
/** the dongle service's control socket (`rtl8851bu serve`, any mode: its station link is rtwlan1 when the group runs) */
const DONGLE_CONTROL = "/run/rtl8851bu.sock"
/** the dongle's driver binaries, the running go service's first (`rtl8851bu` on PATH last) */
const DONGLE_BINARIES = ["/usr/local/libexec/rtl8851bu/rtl8851bu-go", "/usr/local/libexec/rtl8851bu/rtl8851bu"]
/** the dongle's USB vendor:product (RTL8851BU) */
const DONGLE_USB_IDS = ["0bda:b851"]
const NO_CTL = "the rtl8851bu driver here has no control command yet (needs the sta_go_concurrent build)"
export const USAGE =
    "usage: manager cards | status | list | scan | connect <ssid> [--password-stdin] [--hidden] | forget <ssid> | priority <ssid> <n> | mode <internet|direct|both> | power-save <on|off>  [--card <id>]"

const AOS: Board = { name: "AOS", target: `${USER}@${AOS_IP}`, sharedAddress: true }

/** a reason for the person holding the phone */
class Refused extends Error {}

type Params = {
    command: string
    card?: string
    ssid?: string
    password?: string
    hidden?: boolean
    priority?: number
    mode?: string
    on?: boolean
}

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

const WRITES = ["connect", "forget", "priority", "power-save"]

/** argv -> the request; null: not a valid one */
export function parse(argv: string[]): Params | null {
    const args = [...argv]
    const at = args.indexOf("--card")
    let card: string | undefined
    if (at >= 0) {
        card = args.splice(at, 2)[1]
        if (!card) {
            return null
        }
    }
    const words = args.filter((arg) => !arg.startsWith("--"))
    const flags = args.filter((arg) => arg.startsWith("--"))
    const [command, ssid, n] = words
    const known = (allowed: string[]) => flags.every((flag) => allowed.includes(flag))
    if (command === "cards" && words.length === 1 && known([]) && card === undefined) {
        return { command }
    }
    if (["status", "list", "scan"].includes(command) && words.length === 1 && known([])) {
        return { command, card }
    }
    if (command === "connect" && words.length === 2 && known(["--password-stdin", "--hidden"])) {
        return { command, card, ssid, hidden: flags.includes("--hidden") }
    }
    if (command === "forget" && words.length === 2 && known([])) {
        return { command, card, ssid }
    }
    if (command === "priority" && words.length === 3 && known([]) && /^-?\d+$/.test(n)) {
        return { command, card, ssid, priority: Number(n) }
    }
    if (command === "mode" && words.length === 2 && known([]) && ["internet", "direct", "both"].includes(ssid)) {
        return { command, card, mode: ssid }
    }
    if (command === "power-save" && words.length === 2 && known([]) && ["on", "off"].includes(ssid)) {
        return { command, card, on: ssid === "on" }
    }
    return null
}

const basename = (path: string) => path.split("/").filter(Boolean).pop() ?? ""
/** where a sysfs link points, by its last part (the bus or driver name); null when there's no such link */
function linkName(path: string): string | null {
    try {
        return basename(Deno.realPathSync(at(path)))
    } catch {
        return null
    }
}

/** a band and channel from a frequency in MHz */
export function bandOf(mhz: number): string | null {
    return mhz >= 5925 ? "6 GHz" : mhz >= 4900 ? "5 GHz" : mhz >= 2400 ? "2.4 GHz" : null
}

/** the in-use network's channel, frequency and rate from nmcli's cached list */
async function link(iface: string) {
    const out = await nmcli([
        "-t",
        "-e",
        "yes",
        "-f",
        "IN-USE,CHAN,FREQ,RATE",
        "device",
        "wifi",
        "list",
        "ifname",
        iface,
        "--rescan",
        "no",
    ]).catch(() => "")
    const [, chan = "", freq = "", rate = ""] =
        out.split("\n").map(terseFields).find(([inUse]) => inUse.trim() === "*") ?? []
    const mhz = parseInt(freq)
    return {
        link_mbps: parseInt(rate) || null,
        band: mhz ? bandOf(mhz) : null,
        channel: parseInt(chan) || null,
    }
}

/** `iw dev <iface> get power_save`: true/false, or why it can't be read */
async function powerSave(iface: string): Promise<boolean | string> {
    const result = await run(["iw", "dev", iface, "get", "power_save"])
    if (result.code === 127) {
        return "iw isn't installed (it reads power saving)"
    }
    const said = /Power save:\s*(on|off)/i.exec(result.stdout)
    return said ? said[1].toLowerCase() === "on" : `iw can't read ${iface}'s power saving: ${lastLine(result.stderr)}`
}

/** what `iw phy <phy> info` says a card can do: host a P2P group, its bands, its Wi-Fi generation (null: no iw) */
export function phyCaps(info: string) {
    const after = (info.split("Supported interface modes:")[1] ?? "").split("\n").slice(1)
    const end = after.findIndex((line) => !/^\s*\*/.test(line))
    const direct = (end < 0 ? after : after.slice(0, end)).some((line) => /\*\s*P2P-GO\s*$/.test(line))
    // nl80211's bands, as iw numbers them
    const names: Record<string, string> = { "1": "2.4 GHz", "2": "5 GHz", "4": "6 GHz" }
    const bands = [...info.matchAll(/^\s*Band (\d+):/gm)].map((match) => names[match[1]]).filter(Boolean)
    const generation = /EHT/.test(info)
        ? "Wi-Fi 7"
        : /HE (Iftypes|MAC Capabilities|PHY Capabilities)/.test(info)
        ? bands.includes("6 GHz") ? "Wi-Fi 6E" : "Wi-Fi 6"
        : /VHT Capabilities/.test(info)
        ? "Wi-Fi 5"
        : /HT Capabilities/.test(info)
        ? "Wi-Fi 4"
        : null
    return { direct, bands, generation }
}

/** a Wi-Fi generation from a product string's 802.11 standard (802.11ax -> Wi-Fi 6), else null */
export function generationOf(product: string): string | null {
    const standard = /802\.11\s*(be|ax|ac|n)\b/i.exec(product)?.[1].toLowerCase()
    return standard ? ({ be: "Wi-Fi 7", ax: "Wi-Fi 6", ac: "Wi-Fi 5", n: "Wi-Fi 4" })[standard] ?? null : null
}

async function phyInfo(iface: string) {
    const phy = (readText(`/sys/class/net/${iface}/phy80211/name`) ?? "").trim()
    const result = phy ? await run(["iw", "phy", phy, "info"]) : null
    return result && result.code === 0 ? phyCaps(result.stdout) : null
}

/** this card's hotspot is network-safety's fallback; the dog's Wi-Fi Direct group is the RTL8851BU's on GOS */
const AOS_MODE_REASON = "this card is the dog's internet (network-safety runs it), so it doesn't host Wi-Fi Direct"

/** a chipset from a driver's name (rtl8821cu -> RTL8821CU), else the driver */
export const chipsetOf = (driver: string | null) => driver && /^rtl\w+$/i.test(driver) ? driver.toUpperCase() : driver

/** a card's id: its bus and MAC address (the contract's stable id), else bus and interface */
export const cardId = (bus: string, mac: string | null, iface: string) =>
    `${bus}-${mac ? mac.replaceAll(":", "").toLowerCase() : iface}`

/** words that say nothing about which adapter it is */
const GENERIC_WORDS = [
    "usb",
    "wlan",
    "wireless",
    "wifi",
    "wi-fi",
    "network",
    "adapter",
    "device",
    "nic",
    "lan",
    "card",
    "2.0",
    "3.0",
]

/** a card's name: its USB model ("Realtek 802.11ac NIC"), plus the chipset when the product is missing or generic */
export function cardName(bus: string, chipset: string | null, manufacturer = "", product = ""): string {
    const words = product.toLowerCase().split(/\s+/).filter(Boolean)
    const generic = !words.length || words.every((word) => GENERIC_WORDS.includes(word))
    const model = [product.startsWith(manufacturer) ? "" : manufacturer, product].filter(Boolean).join(" ").trim()
    if (!model) {
        return bus === "usb" ? `USB Wi-Fi${chipset ? ` (${chipset})` : ""}` : "Built-in Wi-Fi"
    }
    return generic && chipset ? `${model} (${chipset})` : model
}

/** AOS's card's id (GOS sends everything that isn't the dongle's here, and this checks it) */
function aosCardId(iface: string) {
    const sys = `/sys/class/net/${iface}`
    const known = linkName(`${sys}/device/subsystem`)
    const bus = known && ["usb", "pci", "sdio", "platform"].includes(known) ? known : "other"
    return { bus, id: cardId(bus, (readText(`${sys}/address`) ?? "").trim() || null, iface) }
}

/** AOS's Wi-Fi card (the contract's card object; nothing says it's on another board) */
async function aosCard() {
    const { iface, apConnection } = safety()
    const sys = `/sys/class/net/${iface}`
    const { bus, id } = aosCardId(iface)
    const driver = linkName(`${sys}/device/driver`)
    const now = await wlan(iface)
    const hotspot = now.connected && now.connection === apConnection
    const client = now.connected && !hotspot && !!now.connection
    const [ssid] = client ? await fields(now.connection, ["802-11-wireless.ssid"]).catch(() => [now.connection]) : [""]
    const power = await powerSave(iface)
    const caps = await phyInfo(iface)
    const chipset = chipsetOf(driver)
    const usbString = (name: string) => bus === "usb" ? (readText(`${sys}/device/../${name}`) ?? "").trim() : ""
    const product = usbString("product")
    return {
        id,
        name: cardName(bus, chipset, usbString("manufacturer"), product),
        default: true,
        where: "on AOS",
        generation: caps?.generation ?? generationOf(product),
        bands: caps?.bands ?? [],
        interface: iface,
        bus,
        driver,
        chipset,
        mac: (readText(`${sys}/address`) ?? "").trim() || null,
        connected: client,
        ssid: client ? ssid || now.connection : null,
        ...(now.connected ? await link(iface) : { link_mbps: null, band: null, channel: null }),
        modes: caps?.direct ? ["internet", "direct", "both"] : ["internet"],
        mode: "internet",
        mode_settable: false,
        mode_reason: AOS_MODE_REASON,
        power_save: typeof power === "boolean" ? power : null,
        power_save_settable: typeof power === "boolean" && now.connected,
        power_save_reason: typeof power === "string" ? power : now.connected ? null : `${iface} isn't up`,
    }
}

/** power saving on AOS's card (root): now with iw, and on its active profile for the next time it comes up */
async function setPowerSave(p: Params) {
    const { iface } = safety()
    const now = await wlan(iface)
    if (!now.connected || !now.connection) {
        throw new Refused(`${iface} isn't up`)
    }
    const set = await run(["iw", "dev", iface, "set", "power_save", p.on ? "on" : "off"])
    if (set.code !== 0) {
        throw new Refused(
            set.code === 127 ? "iw isn't installed (it sets power saving)" : `iw: ${lastLine(set.stderr)}`,
        )
    }
    // NetworkManager's 802-11-wireless.powersave: 3 enable, 2 disable
    await nmcli(["connection", "modify", now.connection, "802-11-wireless.powersave", p.on ? "3" : "2"])
    return {}
}

async function setMode(p: Params) {
    if (p.mode !== "internet") {
        throw new Refused(AOS_MODE_REASON)
    }
    return {}
}

async function perform(p: Params): Promise<unknown> {
    const { iface } = safety()
    if (p.card !== undefined && p.card !== aosCardId(iface).id) {
        throw new Refused(`no Wi-Fi card ${p.card} here`)
    }
    switch (p.command) {
        case "cards":
            return { cards: [await aosCard()] }
        case "mode":
            return await setMode(p)
        case "power-save":
            return await setPowerSave(p)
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

/** the dongle's driver answering `ctl <args>` (stdin: a passphrase), or null when no driver here has the command */
async function ctl(args: string[], stdin?: string): Promise<Record<string, unknown> | null> {
    const binaries = [...DONGLE_BINARIES.filter((path) => exists(path)).map(at), "rtl8851bu"]
    for (const binary of binaries) {
        const result = await run([binary, "ctl", ...args], stdin)
        const said = `${result.stdout}\n${result.stderr}`
        // missing, or a driver from before ctl (its usage lists no ctl; it exits before touching the radio)
        if (result.code === 127 || (/usage: rtl8851bu/.test(said) && !/\bctl\b/.test(said.split("usage:")[1]))) {
            continue
        }
        if (result.code !== 0) {
            throw new Refused(lastLine(result.stderr) || lastLine(result.stdout) || `rtl8851bu ctl exit ${result.code}`)
        }
        try {
            return JSON.parse(result.stdout)
        } catch {
            throw new Refused(`rtl8851bu ctl ${args[0]} didn't print one JSON object`)
        }
    }
    return null
}

/** the dongle's USB manufacturer and product strings, or null when it isn't plugged in */
function dongleUsb(): { manufacturer: string; product: string } | null {
    let entries: Deno.DirEntry[] = []
    try {
        entries = [...Deno.readDirSync(at("/sys/bus/usb/devices"))]
    } catch {
        return null
    }
    for (const entry of entries) {
        const dir = `/sys/bus/usb/devices/${entry.name}`
        const id = `${(readText(`${dir}/idVendor`) ?? "").trim()}:${(readText(`${dir}/idProduct`) ?? "").trim()}`
        if (DONGLE_USB_IDS.includes(id)) {
            return {
                manufacturer: (readText(`${dir}/manufacturer`) ?? "").trim(),
                product: (readText(`${dir}/product`) ?? "").trim(),
            }
        }
    }
    return null
}

/** GOS's RTL8851BU dongle as a card, or null when there's none: from its driver's ctl, else what's readable */
export async function dongleCard(): Promise<Record<string, unknown> | null> {
    const goUp = exists(DONGLE_GO_STATE)
    const usb = dongleUsb()
    if (!usb && !goUp && !exists(DONGLE_CONTROL) && !exists(`/sys/class/net/${DONGLE_TUN}`)) {
        return null
    }
    // the name, generation and place are this side's to give, whatever the driver says
    const named = {
        name: cardName("usb", "RTL8851BU", usb?.manufacturer, usb?.product),
        default: false,
        where: "on GOS",
        generation: generationOf(usb?.product ?? ""),
    }
    const answered = await ctl(["card"])
    if (answered) {
        return {
            ...answered,
            ...named,
            generation: answered.generation ?? named.generation,
            bands: answered.bands ?? [],
        }
    }
    let go: { bssid?: string; interface?: string; freq?: number; channel?: number } = {}
    try {
        go = JSON.parse(readText(DONGLE_GO_STATE) ?? "{}")
    } catch {
        // half-written: what's left is still a card
    }
    const mode = goUp ? "direct" : "internet"
    return {
        id: cardId("usb", go.bssid ?? null, go.interface ?? DONGLE_TUN),
        ...named,
        bands: [],
        interface: go.interface ?? DONGLE_TUN,
        bus: "usb",
        driver: "rtl8851bu",
        chipset: "RTL8851BU",
        mac: go.bssid ?? null,
        connected: false,
        ssid: null,
        link_mbps: null,
        band: go.freq ? bandOf(go.freq) : null,
        channel: go.channel ?? null,
        modes: [mode],
        mode,
        mode_settable: false,
        mode_reason: NO_CTL,
        power_save: null,
        power_save_settable: false,
        power_save_reason: NO_CTL,
    }
}

/** a command for the dongle: saved networks are Desktop's (its shared logins), the rest its driver's */
async function onDongle(p: Params): Promise<unknown> {
    if (p.command === "list") {
        return { known: [] }
    }
    if (p.command === "forget" || p.command === "priority") {
        // the driver keeps no logins: forgetting or reordering is Desktop's
        return {}
    }
    const args = p.command === "connect"
        ? ["connect", p.ssid ?? "", ...(p.password ? ["--password-stdin"] : []), ...(p.hidden ? ["--hidden"] : [])]
        : p.command === "mode"
        ? ["mode", p.mode ?? ""]
        : p.command === "power-save"
        ? ["power-save", p.on ? "on" : "off"]
        : [p.command]
    const answer = await ctl(args, p.password ? `${p.password}\n` : undefined)
    if (!answer) {
        throw new Refused(NO_CTL)
    }
    return answer
}

/** the same command on AOS, the password on ssh's stdin: its exit code, stdout and stderr */
async function onAos(args: string[], stdinText: string) {
    const command = ["m20tool", "networking-manager", "--local", ...args].map(quote).join(" ")
    const result = await onBoard(AOS, command, { stdinText })
    if (result.code === 255) {
        return {
            code: 1,
            stdout: "",
            stderr: `can't reach AOS (${AOS_IP}) over ssh: ${lastLine(result.stderr) || "no answer"}`,
        }
    }
    if (result.code === 127 || (result.code === 2 && !result.stderr.includes("usage: manager"))) {
        // no m20tool there, or one from before networking-manager (its CLI says "unknown command")
        return {
            code: 1,
            stdout: "",
            stderr: "AOS's m20tool is missing or too old for this: run m20tool install-on-dog",
        }
    }
    return result
}

/** GOS's side: AOS's card's commands go there, the dongle's to its driver; cards lists both, AOS's first */
async function gos(args: string[]): Promise<number> {
    const p = parse(args)
    if (!p) {
        console.error(USAGE)
        return 2
    }
    const password = args.includes("--password-stdin")
        ? (await new Response(Deno.stdin.readable).text()).split("\n")[0].replace(/\r$/, "")
        : ""
    const said = (result: { code: number; stdout: string; stderr: string }) => {
        if (result.stdout) {
            console.log(result.stdout)
        }
        if (result.stderr) {
            console.error(result.stderr)
        }
        return result.code
    }
    try {
        if (p.command === "cards") {
            const aos = await onAos(["cards"], "")
            if (aos.code !== 0) {
                return said(aos)
            }
            const dongle = await dongleCard()
            const cards = [...JSON.parse(aos.stdout).cards, ...(dongle ? [dongle] : [])]
            // the card the OS prefers first (AOS's: GOS's default route goes through AOS)
            cards.sort((a, b) => Number(!!b.default) - Number(!!a.default))
            console.log(JSON.stringify({ cards }))
            return 0
        }
        const dongle = p.card === undefined ? null : await dongleCard()
        if (dongle && p.card === dongle.id) {
            console.log(JSON.stringify(await onDongle({ ...p, password })))
            return 0
        }
        return said(await onAos(args, password ? `${password}\n` : ""))
    } catch (error) {
        console.error(error instanceof Refused ? error.message : `unexpected: ${(error as Error).message}`)
        return 1
    }
}

/** `m20tool networking-manager [--local] <command>` */
export async function networkingManager(args: string[]): Promise<number> {
    const at = args.indexOf("--local")
    if (at >= 0) {
        args.splice(at, 1)
        return await local(args)
    }
    return await gos(args)
}
