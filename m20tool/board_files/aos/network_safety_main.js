#!/usr/bin/env -S deno run --no-remote --cached-only --no-lock --no-config --no-prompt -A
// M20 network safety, the one program that keeps a way back in: role aos (wlan0, hotspot) or gos (the uplink); ../network_safety.md.
// No imports on purpose: nothing here may need the network (or a lockfile) to start.
//
//   main.js status     anyone: the config and what wlan0 is doing now
//   main.js run        root: the service loop (systemd: network-safety.service)
//   main.js run --dry-run   the same loop on the real state, changing nothing: no hotspot start/stop, no join or
//                      disconnect, no rescan, no config write. It logs each change it WOULD make ("WOULD run: ...")
//                      and every input when it changes ("input ..."): the shadow next to the real service
//                      (m20-network-safety-shadow.service), to compare their decisions.
//   main.js dry-run    root or not: one pass of every check, changing nothing
//   main.js secondary | request connect SSID [--password-stdin] [--hidden] [--force] | forget SSID | power-save on|off

// its folder (config.json): NETWORK_SAFETY_DIR (the compiled tool's unit sets it), else this file's
const configDir = Deno.env.get("NETWORK_SAFETY_DIR") ?? import.meta.dirname
const configPath = `${configDir}/config.json`
const modes = ["ap", "wifiInternet", "wifiNoInternet"]
const defaults = {
    // written on every entry to a Discovery state; boot resumes that Discovery
    savedMode: "ap",
    iface: "wlan0",
    apConnection: "myap50G",
    apStartCommand: ["/opt/robot/scripts/board_resources/wifi/ap_start.sh", "start", "5G"],
    // only sessions that arrive over these count as "someone connected": the boards (internal switch) and any
    // direct Ethernet cable come in on wired interfaces and never count
    countedInterfaces: ["wlan0", "tailscale0"],
    apCheckMinutes: 15,
    // how long each Discovery gets; the clock keeps running through Soft until Hard (or the next mode down)
    discoveryMinutes: 15,
    // Wi-Fi No Internet with no inbound session (ssh, ...) over wlan0 for this long -> AP
    noInternetIdleMinutes: 15,
    // trouble-free time on one network before Soft becomes Hard
    softToHardMinutes: 30,
    joinTimeoutSeconds: 30,
    joinHoldSeconds: 60,
    onlineWaitSeconds: 45,
    // after the check right after joining, internet is only re-checked this often
    onlineCheckSeconds: 900,
    allowOpenNetworks: true,
    // never joined, by this program or by NetworkManager's own autoconnect (their profiles get autoconnect=no, and a
    // connection to one is taken down); matched without case. xfinitywifi: the 8821cu driver hard-hung AOS joining it
    ssidBlacklist: ["xfinitywifi"],
    // tailscale peers to ping; empty means "tailscale reports itself online"
    tailscalePingPeers: [],
    pollSeconds: 5,
    // a hotspot that fails this many starts in a row is broken: try Wi-Fi instead of retrying forever
    apAttemptsBeforeWifi: 3,
    // which board this runs on: "aos" (wlan0, hotspot) or "gos" (the uplink choice)
    role: "aos",
    // where each loop writes its state (status reads it), and where requests come in (root only)
    stateFile: "/run/network-safety/state.json",
    controlSocket: "/run/network-safety/control.sock",
    // aos: requested Wi-Fi changes need GOS's "secondary: ok" first, asked here
    gosStatusUrl: "http://10.21.31.104:8722",
    guardWlanChanges: true,
    // gos: the uplink through AOS (its address on the robot's internal network) and the internet probe through it
    aosGateway: "10.21.31.103",
    internalPrefix: "10.21.31.",
    primaryMetric: 600,
    primaryDns: ["1.1.1.1", "8.8.8.8"],
    probeTargets: ["1.1.1.1", "8.8.8.8"],
    probeSeconds: 5,
    // failed probes in a row before the dongle takes over, good ones in a row before going back
    failAfter: 3,
    recoverAfter: 6,
    // gos: the dongle's driver (rtl8851bu serve --routing off) and the metrics its default route gets
    dongleControl: "/run/rtl8851bu.sock",
    dongleStandbyMetric: 4000,
    dongleActiveMetric: 50,
    tailscalePort: 41641,
    // gos: what "the dongle is a second way in" checks through it (any HTTP answer from the Tailscale one counts)
    internetCheckUrl: "http://connectivitycheck.gstatic.com/generate_204",
    tailscaleCheckUrl: "https://derp1.tailscale.com/derp/probe",
    secondaryCacheSeconds: 20,
    // gos: status and the secondary verdict over HTTP on the internal network address (AOS asks here)
    statusPort: 8722,
    // the no-dongle phone link's Wi-Fi Direct group on this radio (m20tool/board_files/nodongle), while it runs: its
    // clients count as in use, and while its group owner holds the radio's one AP slot it is the way in (no hotspot)
    groupStateFile: "/run/nodongle/group.json",
    // Wi-Fi Direct clients count as someone connected (they drive the robot) and, while one is on, wlan0 is held as it
    // is (no search, join or hotspot switch). Asked over the wired LAN: each Desktop's client counts (an M20's GOS
    // hosts the group on its USB dongle; the no-dongle group on this radio is groupStateFile's); empty asks no one
    wifiDirectUrls: ["http://10.21.31.104:5555/gateways/desktop/net/wifi_direct/clients"],
    // the asking runs beside the loop and never holds it up: how often, and how long one ask may take
    wifiDirectPollSeconds: 5,
    wifiDirectTimeoutSeconds: 2,
    // a client seen this recently still counts while asks fail (GOS busy or rebooting); after that, nobody
    wifiDirectGraceSeconds: 20,
    // a station list its host stopped updating this long ago counts as no stations
    wifiDirectStaleSeconds: 10,
}

/** a probe ping gets half a probe interval; an HTTP check half the verdict's cache time; a restart four join times */
const probeTimeout = (config) => Math.max(1, Math.ceil(config.probeSeconds / 2))
const checkTimeout = (config) => Math.max(1, Math.ceil(config.secondaryCacheSeconds / 2))
const restartTimeout = (config) => config.joinTimeoutSeconds * 4

// ---------------------------------------------------------------------------- helpers

/** run --dry-run: decide on the real state, change nothing (see the top) */
const shadow = Deno.args[0] == "run" && Deno.args.includes("--dry-run")

/** The real clock: the boards always run on it. */
const realClock = {
    now: () => performance.now() / 1000,
    sleep: (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000)),
    busy: (promise) => promise,
}

/**
 * NETWORK_SAFETY_STEP_CLOCK=<seconds> (tests only): simulated time, so a run makes the same decisions however busy the
 * machine is. Time stands still while anything runs (a command, an ask); once nothing does, it jumps to the earliest
 * sleep's end (ties in the order they slept). The run exits when that passes <seconds>.
 */
function stepClock(endSeconds) {
    let now = 0
    let running = 0
    let order = 0
    let checkQueued = false
    const sleepers = []
    // a macrotask, so whatever a finished command or sleep resumed has reached its next await first
    const advanceWhenIdle = () => {
        if (checkQueued) {
            return
        }
        checkQueued = true
        setTimeout(() => {
            checkQueued = false
            if (running > 0 || !sleepers.length) {
                return
            }
            sleepers.sort((a, b) => a.at - b.at || a.order - b.order)
            const next = sleepers.shift()
            if (next.at > endSeconds) {
                Deno.exit(0)
            }
            now = next.at
            next.resolve()
            advanceWhenIdle()
        }, 0)
    }
    return {
        now: () => now,
        sleep: (seconds) =>
            new Promise((resolve) => {
                sleepers.push({ at: now + seconds, order: order++, resolve })
                advanceWhenIdle()
            }),
        busy: async (promise) => {
            running++
            try {
                return await promise
            } finally {
                running--
                advanceWhenIdle()
            }
        },
    }
}

const stepClockEnd = Deno.env.get("NETWORK_SAFETY_STEP_CLOCK")
const clock = stepClockEnd ? stepClock(Number(stepClockEnd)) : realClock
const nowS = () => clock.now()
const sleep = (seconds) => clock.sleep(seconds)
const log = (...parts) => console.log(new Date().toISOString(), ...parts)

/** Runs a command, never throws: {code, out}. code -1 = could not run or timed out. */
async function run(argv, { timeoutSeconds = 30 } = {}) {
    try {
        const output = await clock.busy(new Deno.Command(argv[0], {
            args: argv.slice(1),
            stdout: "piped",
            stderr: "piped",
            signal: AbortSignal.timeout(timeoutSeconds * 1000),
        }).output())
        const decode = (bytes) => new TextDecoder().decode(bytes)
        return { code: output.code, out: decode(output.stdout) + decode(output.stderr) }
    } catch (error) {
        return { code: -1, out: String(error) }
    }
}

/** A command that changes something (the radio, a connection): in a shadow run only logged, and taken as done. */
async function change(argv, options) {
    if (shadow) {
        log(`WOULD run: ${argv.join(" ")}`)
        return { code: 0, out: "" }
    }
    return await run(argv, options)
}

/** A shadow run logs every input when it changes, so each decision can be read against what it saw. */
const lastInputs = new Map()
function noteInput(name, value) {
    const text = JSON.stringify(value)
    if (shadow && lastInputs.get(name) != text) {
        lastInputs.set(name, text)
        log(`input ${name}: ${text}`)
    }
    return value
}

// ---------------------------------------------------------------------------- config

/** The config merged over defaults (unknown keys dropped); anything unreadable means the defaults (hotspot). */
function readConfig() {
    try {
        const parsed = JSON.parse(Deno.readTextFileSync(configPath))
        if (parsed && typeof parsed == "object" && !Array.isArray(parsed)) {
            const config = { ...defaults }
            for (const key of Object.keys(defaults)) {
                if (key in parsed) {
                    config[key] = parsed[key]
                }
            }
            if (!modes.includes(config.savedMode)) {
                config.savedMode = "ap"
            }
            if (!Array.isArray(config.ssidBlacklist) || !config.ssidBlacklist.every((ssid) => typeof ssid == "string")) {
                log("config: ssidBlacklist is not a list of SSIDs, using the default one")
                config.ssidBlacklist = defaults.ssidBlacklist
            }
            if (!Array.isArray(config.wifiDirectUrls) || !config.wifiDirectUrls.every((url) => typeof url == "string")) {
                log("config: wifiDirectUrls is not a list of URLs, asking no one")
                config.wifiDirectUrls = []
            }
            return config
        }
        log("config: not an object, using defaults (AP)")
    } catch (error) {
        log(`config: unreadable (${error?.name}), using defaults (AP)`)
    }
    return { ...defaults }
}

/** Writes the config (temp file + rename); every failure is logged and swallowed. */
function writeConfig(config) {
    if (shadow) {
        log(`WOULD save config (saved mode ${config.savedMode})`)
        return true
    }
    try {
        Deno.mkdirSync(configDir, { recursive: true })
        const temp = `${configPath}.tmp`
        Deno.writeTextFileSync(temp, JSON.stringify(config, null, 4) + "\n")
        Deno.renameSync(temp, configPath)
        return true
    } catch (error) {
        log(`config: could not write ${configPath} (${error?.name}: ${error?.message})`)
        return false
    }
}

function saveMode(config, mode) {
    if (config.savedMode != mode) {
        config.savedMode = mode
        writeConfig(config)
    }
}

// ---------------------------------------------------------------------------- wlan0 state

async function wlanState(config) {
    const { out } = await run(["nmcli", "-g", "GENERAL.STATE,GENERAL.CONNECTION", "device", "show", config.iface])
    const [state = "", connection = ""] = out.trim().split("\n")
    return noteInput("wlan", { connected: state.startsWith("100"), connection: connection.trim() })
}

async function inAp(config) {
    const state = await wlanState(config)
    return state.connected && state.connection == config.apConnection
}

async function inClient(config) {
    const state = await wlanState(config)
    return state.connected && state.connection != "" && state.connection != config.apConnection
}

/**
 * The no-dongle Wi-Fi Direct group (groupStateFile names its interface): up = its interface is a P2P group owner.
 * This tool never changes it; nodongle-group re-forms it on wlan0's channel by itself.
 */
async function groupNow(config) {
    let iface = ""
    try {
        iface = JSON.parse(Deno.readTextFileSync(config.groupStateFile)).interface ?? ""
    } catch {
        // no file: no group
    }
    if (!iface) {
        return noteInput("group", { up: false, iface: "", stations: 0 })
    }
    const up = (await run(["iw", "dev", iface, "info"])).out.includes("type P2P-GO")
    const stations = up
        ? (await run(["iw", "dev", iface, "station", "dump"])).out.split("\n").filter((line) => line.startsWith("Station")).length
        : 0
    return noteInput("group", { up, iface, stations })
}

/** The local addresses that belong to the counted interfaces (the hotspot, Tailscale, a running group's). */
function countedAddresses(config, extra = []) {
    try {
        return new Set(Deno.networkInterfaces()
            .filter((entry) => config.countedInterfaces.includes(entry.name) || extra.includes(entry.name))
            .map((entry) => entry.address))
    } catch {
        return new Set()
    }
}

/** One row of /proc/net/tcp{,6} as {state, localPort, peer}; addresses are little-endian hex per 32-bit word. */
function tcpRows() {
    const rows = []
    for (const [file, v6] of [["/proc/net/tcp", false], ["/proc/net/tcp6", true]]) {
        let text = ""
        try {
            text = Deno.readTextFileSync(file)
        } catch {
            continue
        }
        for (const line of text.split("\n").slice(1)) {
            const fields = line.trim().split(/\s+/)
            if (fields.length < 4) {
                continue
            }
            const [localHex, localPortHex] = fields[1].split(":")
            const [peerHex] = fields[2].split(":")
            rows.push({ state: fields[3], localPort: parseInt(localPortHex, 16), peer: hexAddress(peerHex, v6), local: hexAddress(localHex, v6) })
        }
    }
    return rows
}

function hexAddress(hex, v6) {
    const words = hex.match(/.{8}/g) ?? []
    const bytes = words.flatMap((word) => word.match(/../g).reverse().map((byte) => parseInt(byte, 16)))
    if (!v6) {
        return bytes.join(".")
    }
    // an IPv4-mapped IPv6 address (::ffff:a.b.c.d) reads as plain IPv4
    if (bytes.slice(0, 10).every((byte) => byte == 0) && bytes[10] == 255 && bytes[11] == 255) {
        return bytes.slice(12).join(".")
    }
    const groups = []
    for (let i = 0; i < 16; i += 2) {
        groups.push(((bytes[i] << 8) | bytes[i + 1]).toString(16))
    }
    return groups.join(":").replace(/(^|:)0(:0)+(:|$)/, "::")
}

/**
 * Who is using the robot right now: stations on the hotspot (phones, the controller app, laptops), Wi-Fi Direct
 * clients (wifiDirectNow's: the no-dongle group here and GOS's dongle group; their traffic goes on to GOS, so they rarely
 * show as inbound here) and inbound TCP sessions that arrived over the hotspot, the group or Tailscale. Wired sessions (the other boards, a direct
 * Ethernet cable) don't count. Errs towards "nobody".
 */
async function connectionsNow(config) {
    const group = await groupNow(config)
    const stations = (await run(["iw", "dev", config.iface, "station", "dump"])).out
        .split("\n").filter((line) => line.startsWith("Station")).length
    const rows = tcpRows()
    // state 0A = LISTEN, 01 = ESTABLISHED; an established row on a listening port is an inbound session
    const listening = new Set(rows.filter((row) => row.state == "0A").map((row) => row.localPort))
    const counted = countedAddresses(config, group.up ? [group.iface] : [])
    const inbound = rows
        .filter((row) => row.state == "01" && listening.has(row.localPort) && counted.has(row.local))
        .map((row) => row.peer)
    // the same count as wifiDirectNow, from the group already read
    const wifiDirect = group.stations + wifiDirectClients(config).clients
    return noteInput("connections", { stations, wifiDirect, inbound: [...new Set(inbound)] })
}

// ---------------------------------------------------------------------------- Wi-Fi Direct clients

/** The last asks' answer: clients, where from, and when a client was last seen (successful asks of nobody reset it). */
const asked = { clients: 0, from: "", seenAt: -Infinity }

/** The clients one Desktop reports: stations (unless stale) or TCP sessions, whichever is more; null = no answer. */
async function askDesktop(config, url) {
    try {
        const answer = await clock.busy((async () => {
            const response = await fetch(url, { signal: AbortSignal.timeout(config.wifiDirectTimeoutSeconds * 1000) })
            if (!response.ok) {
                await response.body?.cancel()
                return null
            }
            return await response.json()
        })())
        if (answer === null) {
            return null
        }
        const age = (Number(answer.now_ms) - Number(answer.updated_ms)) / 1000
        // a station list with a time on it must be fresh; one without (iw, asked just now) is
        const fresh = !(answer.updated_ms > 0) || !(age > config.wifiDirectStaleSeconds)
        const stations = fresh && Number.isFinite(answer.stations) ? answer.stations : 0
        const sessions = Number.isFinite(answer.sessions) ? answer.sessions : 0
        return Math.max(stations, sessions)
    } catch {
        return null
    }
}

/** One round of asks: every Desktop (GOS's dongle group; this board's own group is groupNow's). */
async function askWifiDirect(config) {
    let clients = 0
    let answered = false
    const from = []
    for (const url of config.wifiDirectUrls) {
        const count = await askDesktop(config, url)
        answered ||= count != null
        if (count > 0) {
            clients += count
            from.push(new URL(url).host)
        }
    }
    return { clients, answered, from: from.join(", ") }
}

/** Keeps `asked` current beside the loop, so a slow or silent GOS never holds the loop up; `asked` after round 1. */
async function pollWifiDirect(config, firstRound) {
    while (true) {
        try {
            const answer = await askWifiDirect(config)
            if (answer.clients > 0) {
                Object.assign(asked, { clients: answer.clients, from: answer.from, seenAt: nowS() })
            } else if (answer.answered) {
                // someone answered "nobody": no grace
                Object.assign(asked, { clients: 0, from: "", seenAt: -Infinity })
            }
        } catch (error) {
            log(`Wi-Fi Direct ask failed: ${error?.message ?? error}`)
        }
        firstRound()
        await sleep(config.wifiDirectPollSeconds)
    }
}

/** Wi-Fi Direct clients the Desktops reported: the last ones seen, within the grace; errs towards "nobody". */
function wifiDirectClients(config) {
    const clients = nowS() - asked.seenAt <= config.wifiDirectGraceSeconds ? asked.clients : 0
    return noteInput("wifiDirect", { clients, from: clients > 0 ? asked.from : "" })
}

/** Every Wi-Fi Direct client: this board's own group's (groupNow) and the Desktops' (GOS's dongle group). */
async function wifiDirectNow(config) {
    return (await groupNow(config)).stations + wifiDirectClients(config).clients
}

async function online(config) {
    return noteInput("online", await onlineNow(config))
}

async function onlineNow(config) {
    for (const peer of config.tailscalePingPeers) {
        const { code } = await run(["tailscale", "ping", "--c", "1", "--timeout", "5s", peer], { timeoutSeconds: 10 })
        if (code == 0) {
            return true
        }
    }
    const { code, out } = await run(["tailscale", "status", "--json"], { timeoutSeconds: 10 })
    if (code != 0) {
        return false
    }
    try {
        const status = JSON.parse(out)
        return status.BackendState == "Running" && status.Self?.Online == true
    } catch {
        return false
    }
}

// ---------------------------------------------------------------------------- mode changes

async function startAp(config) {
    const result = await change(config.apStartCommand, { timeoutSeconds: 60 })
    log(`ap_start exited ${result.code}`)
    for (let i = 0; i < 12; i++) {
        if (await inAp(config)) {
            log("AP is up")
            return true
        }
        await sleep(config.pollSeconds)
    }
    log("AP did not come up")
    return false
}

/** Whether `ssid` is on the config's blacklist (no case). */
const blacklisted = (config, ssid) => config.ssidBlacklist.some((entry) => entry.toLowerCase() == ssid.toLowerCase())

/** Each Wi-Fi profile's SSID by UUID (profiles rarely change, so each is read once). */
const profileSsids = new Map()

/**
 * NetworkManager never joins a blacklisted SSID on its own: every Wi-Fi profile for one gets autoconnect=no, and one
 * that's up (or coming up) is taken down. Every pass, on both roles; one nmcli listing, plus an SSID read per new profile.
 */
async function enforceBlacklist(config) {
    if (config.ssidBlacklist.length == 0) {
        return
    }
    const listing = await run(["nmcli", "-t", "-e", "no", "-f", "NAME,UUID,TYPE,AUTOCONNECT,ACTIVE", "connection", "show"])
    if (listing.code != 0) {
        return
    }
    const hits = []
    for (const line of listing.out.split("\n")) {
        // NAME may hold ':' (unescaped with -e no); the other four never do
        const fields = line.split(":")
        if (fields.length < 5) {
            continue
        }
        const [uuid, type, autoconnect, active] = fields.slice(-4)
        const name = fields.slice(0, -4).join(":")
        if (type != "802-11-wireless" || !uuid) {
            continue
        }
        if (!profileSsids.has(uuid)) {
            const read = await run(["nmcli", "-g", "802-11-wireless.ssid", "connection", "show", "uuid", uuid])
            if (read.code != 0) {
                continue
            }
            profileSsids.set(uuid, read.out.trim())
        }
        const ssid = profileSsids.get(uuid)
        if (blacklisted(config, ssid)) {
            hits.push({ name, uuid, ssid, autoconnect, active })
        }
    }
    noteInput("blacklisted profiles", hits)
    for (const hit of hits) {
        if (hit.autoconnect != "no") {
            log(`blacklist: ${hit.ssid} (${hit.name}): autoconnect off`)
            await change(["nmcli", "connection", "modify", "uuid", hit.uuid, "connection.autoconnect", "no"])
        }
        if (hit.active == "yes") {
            log(`blacklist: ${hit.ssid} (${hit.name}) is up: taking it down`)
            await change(["nmcli", "connection", "down", "uuid", hit.uuid])
        }
    }
}

/** Saved profiles in range (highest priority, then strongest, first), then open networks, strongest first; both bands; none in `bad`. */
async function candidates(config, bad) {
    const listing = await run(
        ["nmcli", "-t", "-e", "no", "-f", "SIGNAL,FREQ,SECURITY,SSID", "device", "wifi", "list", "ifname", config.iface, "--rescan", shadow ? "no" : "yes"],
        { timeoutSeconds: 40 },
    )
    const visible = listing.out.split("\n").map((line) => {
        const [signal, freq, security, ...ssid] = line.split(":")
        return { signal: Number(signal) || 0, freq, open: security == "" || security == "--", ssid: ssid.join(":") }
    }).filter((network) => network.ssid != "")
    const strongest = new Map()
    for (const network of visible.sort((a, b) => b.signal - a.signal)) {
        if (!strongest.has(network.ssid)) {
            strongest.set(network.ssid, network)
        }
    }
    const saved = []
    const profiles = (await run(["nmcli", "-t", "-e", "no", "-f", "NAME,TYPE", "connection", "show"])).out.split("\n")
        .map((line) => line.split(":")).filter(([name, type]) => type == "802-11-wireless" && name != config.apConnection)
        .map(([name]) => name)
    for (const name of profiles) {
        const ssid = (await run(["nmcli", "-g", "802-11-wireless.ssid", "connection", "show", name])).out.trim()
        if (strongest.has(ssid)) {
            // the order set from the phone app (Desktop's networking manager), higher first; NetworkManager's 0 unset
            const priority = Number((await run(["nmcli", "-g", "connection.autoconnect-priority", "connection", "show", name])).out.trim()) || 0
            if (!blacklisted(config, ssid)) {
                saved.push({ ...strongest.get(ssid), profile: name, priority })
            }
            strongest.delete(ssid)
        }
    }
    const open = config.allowOpenNetworks
        ? [...strongest.values()].filter((network) => network.open && !blacklisted(config, network.ssid))
        : []
    return noteInput(
        "candidates",
        [...saved.sort((a, b) => b.priority - a.priority || b.signal - a.signal), ...open].filter((network) => !bad.has(network.ssid)),
    )
}

async function join(config, network) {
    const profileSsid = network.profile
        ? (await run(["nmcli", "-g", "802-11-wireless.ssid", "connection", "show", network.profile])).out.trim()
        : ""
    if (blacklisted(config, network.ssid) || blacklisted(config, profileSsid)) {
        log(`not joining ${network.ssid}: on the blacklist`)
        return false
    }
    log(`joining ${network.ssid} (${network.profile ? `saved ${network.profile}` : "open"}, ${network.freq}, signal ${network.signal})`)
    const argv = network.profile
        ? ["nmcli", "connection", "up", network.profile, "ifname", config.iface]
        : ["nmcli", "device", "wifi", "connect", network.ssid, "ifname", config.iface]
    await change(argv, { timeoutSeconds: config.joinTimeoutSeconds })
    const until = nowS() + config.joinHoldSeconds
    while (nowS() < until) {
        if (!(await inClient(config))) {
            log(`${network.ssid} did not hold ${config.joinHoldSeconds}s`)
            return false
        }
        await sleep(config.pollSeconds)
    }
    return true
}

async function waitOnline(config) {
    const until = nowS() + config.onlineWaitSeconds
    while (nowS() < until) {
        if (await online(config)) {
            return true
        }
        await sleep(config.pollSeconds)
    }
    return false
}

/** Joins `network`; for the internet kind it must also reach the internet. */
async function joinFor(config, kind, network) {
    if (!(await join(config, network))) {
        return false
    }
    if (kind == "wifiInternet" && !(await waitOnline(config))) {
        log(`${network.ssid} has no internet`)
        return false
    }
    return true
}

// ---------------------------------------------------------------------------- state file and requests (both roles)

/** Writes this loop's state for `status` (temp file + rename); failures are only logged once. */
let stateWriteFailed = false
function writeState(config, state) {
    if (shadow) {
        return
    }
    try {
        const dir = config.stateFile.replace(/\/[^/]*$/, "")
        Deno.mkdirSync(dir, { recursive: true })
        const temp = `${config.stateFile}.tmp`
        Deno.writeTextFileSync(temp, JSON.stringify({ role: config.role, updated: new Date().toISOString(), ...state }, null, 4) + "\n")
        Deno.renameSync(temp, config.stateFile)
        stateWriteFailed = false
    } catch (error) {
        if (!stateWriteFailed) {
            log(`state file: could not write ${config.stateFile} (${error?.name})`)
            stateWriteFailed = true
        }
    }
}

/** Requests from the control socket, handled by the loop between its passes; each gets one JSON answer. */
const requests = []
async function serveControl(config) {
    if (shadow) {
        return
    }
    let listener
    try {
        Deno.mkdirSync(config.controlSocket.replace(/\/[^/]*$/, ""), { recursive: true })
        try {
            Deno.removeSync(config.controlSocket)
        } catch {
            // none left over
        }
        listener = Deno.listen({ transport: "unix", path: config.controlSocket })
        Deno.chmodSync(config.controlSocket, 0o600)
    } catch (error) {
        log(`control: no socket at ${config.controlSocket} (${error?.name}); requests can't reach this loop`)
        return
    }
    for await (const conn of listener) {
        ;(async () => {
            try {
                const request = JSON.parse(await readLine(conn))
                const answer = await new Promise((resolve) => requests.push({ request, resolve }))
                await conn.write(new TextEncoder().encode(JSON.stringify(answer) + "\n"))
            } catch (error) {
                await conn.write(new TextEncoder().encode(JSON.stringify({ ok: false, error: String(error?.message ?? error) }) + "\n")).catch(() => {})
            } finally {
                try {
                    conn.close()
                } catch {
                    // closed by the other side
                }
            }
        })()
    }
}

/** The first line a connection sends (4 KB at most). */
async function readLine(conn) {
    const buffer = new Uint8Array(4096)
    let text = ""
    while (!text.includes("\n") && text.length < 4096) {
        const n = await conn.read(buffer)
        if (n === null) {
            break
        }
        text += new TextDecoder().decode(buffer.subarray(0, n))
    }
    return text.split("\n")[0]
}

/** One request to a unix socket, its JSON answer (null when nothing listens there). */
async function askSocket(path, request) {
    return await clock.busy((async () => {
        let conn
        try {
            conn = await Deno.connect({ transport: "unix", path })
        } catch {
            return null
        }
        try {
            await conn.write(new TextEncoder().encode(JSON.stringify(request) + "\n"))
            return JSON.parse(await readLine(conn))
        } finally {
            try {
                conn.close()
            } catch {
                // already closed
            }
        }
    })())
}

/** GOS's verdict on the second way in, asked over the internal network: {ok, reasons, ...} */
async function secondaryVerdict(config) {
    try {
        return await clock.busy((async () => {
            const response = await fetch(`${config.gosStatusUrl}/secondary`, { signal: AbortSignal.timeout(45000) })
            return await response.json()
        })())
    } catch (error) {
        return { ok: false, reasons: [`GOS's network-safety didn't answer at ${config.gosStatusUrl} (${error?.name})`] }
    }
}

// ---------------------------------------------------------------------------- aos: requested Wi-Fi changes

const profileName = (ssid) => `m20tool-${ssid.replace(/[^\w.-]/g, "_")}`

async function nmcliFields(name, wanted, secrets = false) {
    const { out } = await run(["nmcli", ...(secrets ? ["-s"] : []), "-t", "-e", "no", "-f", wanted.join(","), "connection", "show", name])
    const lines = out.split("\n")
    return wanted.map((field) => (lines.find((line) => line.startsWith(`${field}:`)) ?? "").slice(field.length + 1).trim())
}

async function profilesFor(config, ssid) {
    const names = (await run(["nmcli", "-t", "-e", "no", "-f", "NAME,TYPE", "connection", "show"])).out.split("\n")
        .map((line) => line.split(":")).filter(([name, type]) => type == "802-11-wireless" && name != config.apConnection)
        .map(([name]) => name)
    const found = []
    for (const name of names) {
        if ((await nmcliFields(name, ["802-11-wireless.ssid"]))[0] == ssid) {
            found.push(name)
        }
    }
    return found
}

/** sets (or with null, removes) a profile's WPA password through nmcli's edit mode: the password only on its stdin */
async function setPassword(name, password, keyMgmt = "wpa-psk") {
    const lines = password === null
        ? ["remove 802-11-wireless-security"]
        : [`set 802-11-wireless-security.key-mgmt ${keyMgmt}`, `set 802-11-wireless-security.psk ${password}`]
    return await clock.busy((async () => {
        const child = new Deno.Command("nmcli", { args: ["connection", "edit", "id", name], stdin: "piped", stdout: "null", stderr: "null" }).spawn()
        const writer = child.stdin.getWriter()
        await writer.write(new TextEncoder().encode([...lines, "save persistent", "quit", ""].join("\n")))
        await writer.close()
        return (await child.status).code
    })())
}

function joinFailure(ssid, error, gavePassword) {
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

/** Joins a requested network (saved with autoconnect off); a failure removes the new login and rejoins the previous one. */
async function requestConnect(config, request) {
    const ssid = request.ssid ?? ""
    const password = request.password ?? ""
    if (!ssid || new TextEncoder().encode(ssid).length > 32) {
        return { ok: false, error: "a network name is 1 to 32 bytes" }
    }
    if (password && !(password.length >= 8 && password.length <= 63)) {
        return { ok: false, error: "a WPA password is 8 to 63 characters" }
    }
    if (blacklisted(config, ssid)) {
        return { ok: false, error: `${ssid} is on network-safety's blacklist (ssidBlacklist in its config.json)` }
    }
    const [hotspot] = await nmcliFields(config.apConnection, ["802-11-wireless.ssid"])
    if (ssid == hotspot) {
        return { ok: false, error: `${ssid} is the dog's own hotspot: network-safety brings it up by itself` }
    }
    let [name] = await profilesFor(config, ssid)
    let created = false
    let previousSecurity = null
    if (!name && !password) {
        // a new network with no password: only an open one in range (or a hidden one) can be joined
        const seen = (await run(["nmcli", "-t", "-e", "no", "-f", "SIGNAL,SECURITY,SSID", "device", "wifi", "list", "ifname", config.iface, "--rescan", "no"]))
            .out.split("\n").map((line) => line.split(":")).find(([, , ...rest]) => rest.join(":") == ssid)
        if (seen && seen[1] != "" && seen[1] != "--") {
            return { ok: false, error: `${ssid} needs a password` }
        }
        if (!seen && !request.hidden) {
            return { ok: false, error: `${ssid} isn't in range` }
        }
    }
    if (!name) {
        name = profileName(ssid)
        const added = await run(["nmcli", "connection", "add", "type", "wifi", "ifname", config.iface, "con-name", name, "ssid", ssid,
            "connection.autoconnect", "no", ...(request.hidden ? ["802-11-wireless.hidden", "yes"] : [])])
        if (added.code != 0) {
            return { ok: false, error: `couldn't save ${ssid}: ${added.out.trim().split("\n").pop()}` }
        }
        created = true
    } else if (password) {
        const [keyMgmt, psk] = await nmcliFields(name, ["802-11-wireless-security.key-mgmt", "802-11-wireless-security.psk"], true)
        previousSecurity = { keyMgmt, psk }
    }
    await run(["nmcli", "connection", "modify", name, "connection.autoconnect", "no"])
    if (password) {
        await setPassword(name, password)
    }
    const before = await wlanState(config)
    if (before.connected && before.connection == name) {
        return { ok: true, ip: await wlanAddress(config), joined: name }
    }
    log(`request: join ${ssid} (${name})`)
    const up = await run(["nmcli", "--wait", String(config.joinTimeoutSeconds), "connection", "up", name, "ifname", config.iface],
        { timeoutSeconds: config.joinTimeoutSeconds * 2 })
    const after = await wlanState(config)
    if (up.code == 0 && after.connected && after.connection == name) {
        return { ok: true, ip: await wlanAddress(config), joined: name }
    }
    const why = joinFailure(ssid, up.out.trim().split("\n").pop().replace(/^Error: /, ""), !!password)
    if (created) {
        await run(["nmcli", "connection", "delete", name])
    } else if (previousSecurity) {
        await setPassword(name, previousSecurity.keyMgmt ? previousSecurity.psk : null, previousSecurity.keyMgmt || undefined)
    }
    const previous = before.connected && before.connection != config.apConnection ? before.connection : ""
    let back = ""
    if (previous) {
        const again = await run(["nmcli", "--wait", String(config.joinTimeoutSeconds), "connection", "up", previous, "ifname", config.iface],
            { timeoutSeconds: config.joinTimeoutSeconds * 2 })
        back = again.code == 0 ? `; back on ${previous}` : `; ${previous} didn't come back`
    }
    return { ok: false, error: `${why}${back}` }
}

async function wlanAddress(config) {
    const first = (await run(["nmcli", "-e", "no", "-g", "IP4.ADDRESS", "device", "show", config.iface])).out.split(/[\n|]/)[0].trim()
    return first ? first.split("/")[0] : null
}

async function requestForget(config, request) {
    const names = await profilesFor(config, request.ssid ?? "")
    if (!names.length) {
        return { ok: false, error: `no saved network ${request.ssid}` }
    }
    for (const name of names) {
        await run(["nmcli", "connection", "delete", name])
    }
    return { ok: true }
}

async function requestPowerSave(config, request) {
    const on = request.on === true
    const set = await run(["iw", "dev", config.iface, "set", "power_save", on ? "on" : "off"])
    const { connection } = await wlanState(config)
    if (connection && connection != config.apConnection) {
        // NetworkManager's values: 3 = enable, 2 = disable
        await run(["nmcli", "connection", "modify", connection, "802-11-wireless.powersave", on ? "3" : "2"])
    }
    return set.code == 0 ? { ok: true } : { ok: false, error: `iw: ${set.out.trim()}` }
}

/** One request, guarded: a change to wlan0 waits for GOS to confirm the dongle is a working way in (unless forced). */
async function handleAosRequest(config, request) {
    if (request.cmd == "status") {
        return { ok: true, wlan0: await wlanState(config) }
    }
    if (request.cmd != "request") {
        return { ok: false, error: "cmd: status or request" }
    }
    const handlers = { connect: requestConnect, forget: requestForget, "power-save": requestPowerSave }
    const handler = handlers[request.what]
    if (!handler) {
        return { ok: false, error: "what: connect, forget or power-save" }
    }
    if (config.guardWlanChanges && !request.force) {
        const verdict = await secondaryVerdict(config)
        if (!verdict.ok) {
            log(`request ${request.what} refused: no second way in (${(verdict.reasons ?? []).join("; ")})`)
            return { ok: false, error: `not changing AOS's Wi-Fi without a second way in: ${(verdict.reasons ?? ["unknown"]).join("; ")}` }
        }
    }
    return await handler(config, request)
}

// ---------------------------------------------------------------------------- gos: the uplink

/** The interface with the robot's internal address (eth0 on the m20), or "" before it has one. */
function internalInterface(config) {
    try {
        return Deno.networkInterfaces().find((entry) => entry.family == "IPv4" && entry.address.startsWith(config.internalPrefix))?.name ?? ""
    } catch {
        return ""
    }
}

function internalAddress(config) {
    try {
        return Deno.networkInterfaces().find((entry) => entry.family == "IPv4" && entry.address.startsWith(config.internalPrefix))?.address ?? ""
    } catch {
        return ""
    }
}

/** The dongle's station link as the driver reports it: {present, connected, interface, ip, dns, ssid}. */
async function dongleLink(config) {
    const answer = await askSocket(config.dongleControl, { cmd: "status" }).catch(() => null)
    const sta = answer?.sta
    return noteInput("dongle", {
        present: !!answer,
        connected: sta?.state == "connected" && !!sta?.interface && !!sta?.ip,
        interface: sta?.interface ?? null,
        ip: sta?.ip ?? null,
        dns: sta?.dns ?? [],
        ssid: sta?.ssid ?? null,
    })
}

/** Does any probe target answer a ping sent out of `dev` (bound to it, so our own default route doesn't matter)? */
async function primaryAnswers(config, dev) {
    if (!dev) {
        return false
    }
    for (const target of config.probeTargets) {
        const wait = probeTimeout(config)
        if ((await run(["ping", "-n", "-q", "-c", "1", "-W", String(wait), "-I", dev, target], { timeoutSeconds: wait * 2 })).code == 0) {
            return true
        }
    }
    return false
}

async function defaultRoutes() {
    return (await run(["ip", "route", "show", "default"])).out.split("\n").map((line) => line.trim()).filter(Boolean)
}

/** The route through AOS, with its DNS (systemd-resolved sends a link's queries out of that link). Was aos-uplink. */
async function ensurePrimaryRoute(config, dev) {
    const want = `default via ${config.aosGateway} dev ${dev} metric ${config.primaryMetric}`
    if ((await defaultRoutes()).includes(want)) {
        return false
    }
    await change(["ip", "route", "replace", "default", "via", config.aosGateway, "dev", dev, "metric", String(config.primaryMetric)])
    await change(["resolvectl", "dns", dev, ...config.primaryDns])
    await change(["resolvectl", "domain", dev, "~."])
    log(`primary route: ${want}`)
    return true
}

/** The dongle's route, Tailscale rule and DNS for standby or `active`; each checked first, so nothing changes needlessly. */
async function applyDongle(config, link, active) {
    const dev = link.interface
    const metric = String(active ? config.dongleActiveMetric : config.dongleStandbyMetric)
    const other = String(active ? config.dongleStandbyMetric : config.dongleActiveMetric)
    const routes = await defaultRoutes()
    if (!routes.some((route) => route.startsWith(`default dev ${dev} `) && route.includes(`metric ${metric}`))) {
        await change(["ip", "route", "replace", "default", "dev", dev, "metric", metric])
    }
    if (routes.some((route) => route.startsWith(`default dev ${dev} `) && route.includes(`metric ${other}`))) {
        await change(["ip", "route", "del", "default", "dev", dev, "metric", other])
    }
    const port = String(config.tailscalePort)
    for (const [chain, flag, which] of [["INPUT", "-i", "--dport"], ["OUTPUT", "-o", "--sport"]]) {
        const rule = [chain, flag, dev, "-p", "udp", which, port, "-j", "DROP"]
        const present = (await run(["iptables", "-C", ...rule])).code == 0
        if (active && present) {
            await change(["iptables", "-D", ...rule])
        } else if (!active && !present) {
            await change(["iptables", "-I", ...rule])
        }
    }
    const dns = (await run(["resolvectl", "dns", dev])).out
    const hasDns = link.dns.some((server) => dns.includes(server))
    if (active && !hasDns && link.dns.length) {
        await change(["resolvectl", "dns", dev, ...link.dns])
        await change(["resolvectl", "domain", dev, "~."])
    } else if (!active && hasDns) {
        await change(["resolvectl", "revert", dev])
    }
}

/** curl through `dev`: the HTTP code (0 = no answer). */
async function httpCode(config, dev, url) {
    const limit = checkTimeout(config)
    const { code, out } = await run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", String(limit), "--interface", dev, url], { timeoutSeconds: limit * 2 })
    return code == 0 || /^\d{3}$/.test(out.trim()) ? Number(out.trim()) || 0 : 0
}

/** Is the dongle a working second way in: joined, the internet through it, and Tailscale's relays through it? */
let secondaryCache = null
async function secondaryNow(config) {
    if (secondaryCache && nowS() - secondaryCache.at < config.secondaryCacheSeconds) {
        return secondaryCache.verdict
    }
    const link = await dongleLink(config)
    const reasons = []
    let internet = false
    let tailscale = false
    if (!link.present) {
        reasons.push("the USB Wi-Fi dongle on GOS isn't running (unplugged, or rtl8851bu-go.service is down)")
    } else if (!link.connected) {
        reasons.push("the USB Wi-Fi dongle on GOS isn't joined to a network")
    } else {
        internet = (await httpCode(config, link.interface, config.internetCheckUrl)) == 204
        if (!internet) {
            reasons.push(`no internet through the dongle (${link.ssid})`)
        }
        tailscale = (await httpCode(config, link.interface, config.tailscaleCheckUrl)) > 0
        if (!tailscale) {
            reasons.push("Tailscale's relays don't answer through the dongle")
        }
    }
    const verdict = { ok: reasons.length == 0, reasons, dongle: link, internet, tailscale }
    secondaryCache = { at: nowS(), verdict }
    return verdict
}

/** Status and the secondary verdict over HTTP on the internal address (AOS's loop asks here before a Wi-Fi change). */
function serveGosHttp(config, current) {
    const hostname = internalAddress(config)
    if (shadow || !hostname) {
        if (!hostname) {
            log("status: no internal address yet, no HTTP status")
        }
        return
    }
    try {
        Deno.serve({ hostname, port: config.statusPort, onListen: () => log(`status on http://${hostname}:${config.statusPort}`) }, async (request) => {
            const path = new URL(request.url).pathname
            if (path == "/secondary") {
                return Response.json(await secondaryNow(config))
            }
            if (path == "/status") {
                return Response.json(current())
            }
            return new Response("GET /status or /secondary\n", { status: 404 })
        })
    } catch (error) {
        log(`status: no HTTP on ${hostname}:${config.statusPort} (${error?.name})`)
    }
}

// States as in ../network_safety.md's gos diagram: Primary (via AOS), Dongle (the dongle carries the route), NoUplink.
async function serveGos(config) {
    let state = "Primary"
    let fails = 0
    let goods = 0
    let since = new Date().toISOString()
    let switches = 0
    let dev = ""
    let link = { present: false, connected: false }
    let primaryOk = null
    const current = () => ({ state, since, switches, primary: { interface: dev, gateway: config.aosGateway, ok: primaryOk, fails, goods }, dongle: link })
    let serving = false
    let loggedState = null
    while (true) {
        await watchdogPing()
        await enforceBlacklist(config)
        try {
            dev = internalInterface(config)
            if (dev) {
                await ensurePrimaryRoute(config, dev)
                // the HTTP status listens on the internal address, so it starts once eth0 has one
                serving ||= (serveGosHttp(config, current), true)
            }
            primaryOk = noteInput("primary", await primaryAnswers(config, dev))
            link = await dongleLink(config)
            if (primaryOk) {
                goods++
                fails = 0
            } else {
                fails++
                goods = 0
            }
            const before = state
            if (state == "Primary" && fails >= config.failAfter) {
                state = link.connected ? "Dongle" : "NoUplink"
            } else if (state == "Dongle" && goods >= config.recoverAfter) {
                state = "Primary"
            } else if (state == "Dongle" && !link.connected) {
                state = "NoUplink"
            } else if (state == "NoUplink" && primaryOk) {
                state = "Primary"
            } else if (state == "NoUplink" && link.connected) {
                state = "Dongle"
            }
            if (state != before) {
                since = new Date().toISOString()
                switches++
                log(`uplink: ${before} -> ${state} (through AOS ${primaryOk ? `answered ${goods}` : `failed ${fails}`} in a row; dongle ${link.connected ? `on ${link.ssid}` : "not joined"})`)
            }
            if (link.connected) {
                await applyDongle(config, link, state == "Dongle")
            }
            if (state != loggedState) {
                loggedState = state
            }
            writeState(config, current())
        } catch (error) {
            log(`unexpected error (keeping the routes as they are): ${error?.stack ?? error}`)
        }
        await sleep(config.probeSeconds)
    }
}

// ---------------------------------------------------------------------------- the loop (aos)

/** Tells systemd the loop is alive (WatchdogSec); a no-op outside systemd. */
async function watchdogPing() {
    if (Deno.env.get("NOTIFY_SOCKET")) {
        await run(["systemd-notify", `--pid=${Deno.pid}`, "WATCHDOG=1"], { timeoutSeconds: 10 })
    }
}

// State names match the diagram in ../network_safety.md: AP Discovery / AP Up, then for each Wi-Fi kind
// (wifiInternet, wifiNoInternet) Discovery -> Soft -> Hard, with Soft -> Bumps on trouble.
async function serve(config) {
    // the Wi-Fi kind each Discovery falls through to when its 15 min run out or it has no good candidates
    const nextAfterDiscovery = { wifiInternet: "wifiNoInternet", wifiNoInternet: "ap" }
    let state = "APDiscovery"
    let kind = null
    let network = null
    // per Discovery: the networks that failed and when its 15 min end; kept across a failed Bumps
    let bad = new Set()
    let discoveryEnds = 0
    let softSince = 0
    let lastOnlineCheck = 0
    // Wi-Fi No Internet: when someone was last connected
    let lastUsed = 0
    // failed starts plus drops in this AP stretch; only a stable 15 min (or leaving AP) clears it, so a flapping
    // hotspot can't loop forever
    let apFailures = 0
    const apFailed = (why) => {
        if (++apFailures >= config.apAttemptsBeforeWifi) {
            log(`hotspot failed ${apFailures} times (${why}), trying Wi-Fi`)
            apFailures = 0
            apSince = null
            enterDiscovery("wifiInternet", { fresh: true })
        } else {
            enterAp()
        }
    }
    // when the current stretch in AP began; a hotspot flap keeps it
    let apSince = null

    const enterAp = () => {
        state = "APDiscovery"
        saveMode(config, "ap")
    }
    const enterDiscovery = (newKind, { fresh }) => {
        kind = newKind
        state = "Discovery"
        saveMode(config, kind)
        if (fresh) {
            bad = new Set()
            discoveryEnds = nowS() + config.discoveryMinutes * 60
        }
    }
    const enterSoft = (newKind, newNetwork) => {
        kind = newKind
        network = newNetwork
        state = "Soft"
        softSince = nowS()
        lastOnlineCheck = nowS()
        lastUsed = nowS()
    }

    if (await inClient(config)) {
        // already on a network (e.g. the service restarted): keep it rather than cutting the link
        const connection = (await wlanState(config)).connection
        enterSoft((await online(config)) ? "wifiInternet" : "wifiNoInternet", { ssid: connection, profile: connection })
        saveMode(config, kind)
        discoveryEnds = nowS() + config.discoveryMinutes * 60
    } else if (config.savedMode == "ap") {
        enterAp()
    } else {
        enterDiscovery(config.savedMode, { fresh: true })
    }
    log(`start: saved mode ${config.savedMode}`)

    // while a Wi-Fi Direct client drives, wlan0 is held as it is; the Discovery clock starts over once they leave
    let holding = false
    const held = async () => {
        const clients = await wifiDirectNow(config)
        if ((clients > 0) != holding) {
            holding = clients > 0
            log(holding ? "in use (Wi-Fi Direct client): holding wlan0 as it is" : "Wi-Fi Direct client gone: resuming")
        }
        if (holding) {
            discoveryEnds = nowS() + config.discoveryMinutes * 60
        }
        return holding
    }

    let loggedState = null
    serveControl(config)
    while (true) {
        await watchdogPing()
        // requested changes (guarded by GOS's verdict), between passes so they never race the state machine
        while (requests.length) {
            const { request, resolve } = requests.shift()
            const answer = await handleAosRequest(config, request).catch((error) => ({ ok: false, error: String(error?.message ?? error) }))
            if (request.what == "connect" && answer.ok) {
                // a requested network starts its own Soft stretch, with a fresh Discovery clock behind it
                enterSoft((await online(config)) ? "wifiInternet" : "wifiNoInternet", { ssid: request.ssid, profile: answer.joined })
                saveMode(config, kind)
                discoveryEnds = nowS() + config.discoveryMinutes * 60
                apSince = null
            }
            resolve(answer)
        }
        const label = state.startsWith("AP") ? state : `${kind}.${state}${network && state != "Discovery" ? ` (${network.ssid})` : ""}`
        if (label != loggedState) {
            log(`state: ${loggedState ?? "Boot"} -> ${label}`)
            loggedState = label
        }
        await enforceBlacklist(config)
        writeState(config, { state: label, savedMode: config.savedMode, wlan0: await wlanState(config) })
        try {
            if (state == "APDiscovery") {
                const group = await groupNow(config)
                if (group.up) {
                    // the group owner holds the radio's one AP slot (#{AP, P2P-GO} <= 1): the hotspot can't start, and
                    // the group (WPA2, its passphrase in nodongle's staging folder) is the way in instead
                    log(`the Wi-Fi Direct group on ${group.iface} is up: it is the way in, the hotspot stays off`)
                    apSince ??= nowS()
                    state = "APUp"
                } else if (await startAp(config)) {
                    apSince ??= nowS()
                    state = "APUp"
                } else {
                    apFailed("start failed")
                }
            } else if (state == "APUp") {
                if (!(await inAp(config)) && !(await groupNow(config)).up) {
                    log("hotspot went down")
                    apFailed("went down")
                } else if (nowS() - apSince >= config.apCheckMinutes * 60) {
                    const who = await connectionsNow(config)
                    if (who.stations > 0 || who.inbound.length > 0 || who.wifiDirect > 0) {
                        const why = [
                            ...(who.stations > 0 ? [`${who.stations} stations`] : []),
                            ...(who.inbound.length > 0 ? [`inbound ${who.inbound.join(", ")}`] : []),
                            ...(who.wifiDirect > 0 ? ["Wi-Fi Direct client"] : []),
                        ]
                        log(`someone connected: in use (${why.join(", ")}), waiting again`)
                        apSince = nowS()
                        apFailures = 0
                    } else {
                        apFailures = 0
                        log("nobody connected")
                        apSince = null
                        enterDiscovery("wifiInternet", { fresh: true })
                    }
                }
            } else if (state == "Discovery") {
                if (await held()) {
                    // nothing changes under a driver: no hotspot down, no scan, no join
                    await sleep(config.pollSeconds)
                    continue
                }
                if (await inAp(config)) {
                    await change(["nmcli", "connection", "down", config.apConnection])
                }
                const found = nowS() < discoveryEnds ? await candidates(config, bad) : []
                if (found.length == 0) {
                    log(nowS() < discoveryEnds ? "no good candidates" : `${config.discoveryMinutes} min used up`)
                    const next = nextAfterDiscovery[kind]
                    next == "ap" ? enterAp() : enterDiscovery(next, { fresh: true })
                } else if (await joinFor(config, kind, found[0])) {
                    enterSoft(kind, found[0])
                } else {
                    log(`${found[0].ssid} marked bad`)
                    bad.add(found[0].ssid)
                    await change(["nmcli", "device", "disconnect", config.iface])
                }
            } else if (state == "Soft" || state == "Hard") {
                let trouble = !(await inClient(config)) ? "link lost" : null
                if (!trouble && nowS() - lastOnlineCheck >= config.onlineCheckSeconds) {
                    lastOnlineCheck = nowS()
                    const isOnline = await online(config)
                    if (kind == "wifiInternet" && !isOnline) {
                        trouble = "internet lost"
                    } else if (kind == "wifiNoInternet" && isOnline) {
                        log(`${network.ssid} has internet now`)
                        enterSoft("wifiInternet", network)
                        discoveryEnds = nowS() + config.discoveryMinutes * 60
                        continue
                    }
                }
                if (!trouble && kind == "wifiNoInternet") {
                    // client mode: iw lists the access point as a station, so only inbound sessions (and Wi-Fi Direct) count
                    const who = await connectionsNow(config)
                    if (who.inbound.length > 0 || who.wifiDirect > 0) {
                        lastUsed = nowS()
                    } else if (nowS() - lastUsed >= config.noInternetIdleMinutes * 60) {
                        log(`nobody connected for ${config.noInternetIdleMinutes} min`)
                        enterAp()
                        continue
                    }
                }
                if (trouble) {
                    log(`${network.ssid}: ${trouble}`)
                    if (state == "Hard") {
                        enterDiscovery("wifiInternet", { fresh: true })
                    } else {
                        state = "Bumps"
                    }
                } else if (state == "Soft" && nowS() - softSince >= config.softToHardMinutes * 60) {
                    state = "Hard"
                }
            } else if (state == "Bumps") {
                if (await held()) {
                    // no rejoin under a driver either (NetworkManager may bring the link back on its own)
                } else if (nowS() >= discoveryEnds) {
                    // Soft still burns its Discovery's clock: out of time means the next mode down
                    log(`${network.ssid}: ${config.discoveryMinutes} min Discovery used up, no rejoin`)
                    enterDiscovery(kind, { fresh: false })
                } else if (network.ssid && (network.profile || network.open) && (await joinFor(config, kind, network))) {
                    enterSoft(kind, network)
                } else {
                    log(`${network.ssid} rejoin failed, marked bad`)
                    bad.add(network.ssid)
                    enterDiscovery(kind, { fresh: false })
                }
            }
        } catch (error) {
            log(`unexpected error, falling back to AP: ${error?.stack ?? error}`)
            state.startsWith("AP") ? apFailed("error") : enterAp()
        }
        await sleep(config.pollSeconds)
    }
}

async function dryRun(config) {
    log(`config (${configPath}):`, JSON.stringify(config))
    log("wlan0:", JSON.stringify(await wlanState(config)), "inAp", await inAp(config), "inClient", await inClient(config))
    log("Wi-Fi Direct:", JSON.stringify(await askWifiDirect(config)))
    log("connections:", JSON.stringify(await connectionsNow(config)))
    log("online:", await online(config))
    // only lists what is visible; a rescan while hosting the hotspot is harmless
    const listing = await run(["nmcli", "-t", "-e", "no", "-f", "SIGNAL,FREQ,SECURITY,SSID", "device", "wifi", "list", "ifname", config.iface])
    log("visible networks:\n" + listing.out.trim())
}

/** `request ...` from a shell (m20tool's networking manager runs it on AOS): handed to the running loop. */
async function requestCli(config, args) {
    const [what, ...rest] = args
    const flag = (name) => rest.includes(name)
    const words = rest.filter((word) => !word.startsWith("--"))
    const request = { cmd: "request", what, force: flag("--force") }
    if (what == "connect") {
        request.ssid = words[0]
        request.hidden = flag("--hidden")
        if (flag("--password-stdin")) {
            const text = new TextDecoder().decode(await new Response(Deno.stdin.readable).arrayBuffer())
            request.password = text.split("\n")[0].replace(/\r$/, "")
        }
    } else if (what == "forget") {
        request.ssid = words[0]
    } else if (what == "power-save" && ["on", "off"].includes(words[0])) {
        request.on = words[0] == "on"
    } else {
        console.error("usage: main.js request connect SSID [--password-stdin] [--hidden] [--force] | forget SSID | power-save on|off [--force]")
        return 2
    }
    let answer = await askSocket(config.controlSocket, request)
    if (answer === null && (await run(["systemctl", "is-active", "--quiet", "network-safety"])).code != 0) {
        // no loop running (stopped by hand): nothing to race, so it's carried out here
        answer = await handleAosRequest(config, request)
    } else if (answer === null) {
        // a loop from before requests: guard here, restart it into this build (the hotspot blinks), ask again
        if (config.guardWlanChanges && !request.force) {
            const verdict = await secondaryVerdict(config)
            if (!verdict.ok) {
                console.error(`not changing AOS's Wi-Fi without a second way in: ${verdict.reasons.join("; ")}`)
                return 1
            }
        }
        // only a service that runs this binary comes back with a socket: an older install is setup's to migrate
        const unit = (await run(["systemctl", "show", "-p", "ExecStart", "--value", "network-safety"])).out
        if (!unit.includes(Deno.execPath())) {
            console.error(`network-safety here runs an older install (${unit.match(/path=(\S+)/)?.[1] ?? "unknown"}), which takes no requests: run m20tool setup on AOS first`)
            return 1
        }
        console.error("network-safety's running loop is older than this build: restarting it into this one")
        const dir = config.controlSocket.replace(/\/[^/]*$/, "")
        Deno.mkdirSync(dir, { recursive: true })
        const watcher = Deno.watchFs(dir)
        await run(["systemctl", "restart", "network-safety"], { timeoutSeconds: restartTimeout(config) })
        // the new loop's socket appearing is the event to ask again on
        const created = (async () => {
            for await (const event of watcher) {
                if (event.paths.includes(config.controlSocket) && (answer = await askSocket(config.controlSocket, request)) !== null) {
                    return
                }
            }
        })()
        if ((answer = await askSocket(config.controlSocket, request)) === null) {
            await created
        }
        watcher.close()
    }
    console.log(JSON.stringify(answer))
    if (!answer.ok) {
        console.error(answer.error)
    }
    return answer.ok ? 0 : 1
}

function readState(config) {
    try {
        return JSON.parse(Deno.readTextFileSync(config.stateFile))
    } catch {
        return null
    }
}

const command = Deno.args[0] ?? "status"
const config = readConfig()
if (command == "run") {
    if (Deno.uid() != 0 && !shadow && !Deno.env.get("NETWORK_SAFETY_TEST")) {
        console.error(`run needs root (it changes ${config.role == "gos" ? "routes" : "wlan0"}); try: main.js status`)
        Deno.exit(1)
    }
    if (!writeConfig(config)) {
        log("continuing without a writable config")
    }
    if (config.role == "gos") {
        await serveGos(config)
    } else {
        // the first decision waits for the first ask round, but never longer than its asks may take
        let firstRound
        const firstAsk = new Promise((resolve) => (firstRound = resolve))
        pollWifiDirect(config, firstRound)
        await Promise.race([firstAsk, sleep(config.wifiDirectTimeoutSeconds * config.wifiDirectUrls.length)])
        await serve(config)
    }
} else if (command == "dry-run") {
    await dryRun(config)
} else if (command == "secondary") {
    const verdict = config.role == "gos" ? await secondaryNow(config) : await secondaryVerdict(config)
    console.log(JSON.stringify(verdict, null, 4))
    Deno.exit(verdict.ok ? 0 : 1)
} else if (command == "request") {
    Deno.exit(await requestCli(config, Deno.args.slice(1)))
} else if (config.role == "gos") {
    console.log(JSON.stringify({ configPath, config, state: readState(config) }, null, 4))
} else {
    console.log(JSON.stringify({ configPath, config, state: readState(config), wlan0: await wlanState(config) }, null, 4))
}
