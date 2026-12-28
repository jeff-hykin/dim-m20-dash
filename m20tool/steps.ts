// What `m20tool setup` does on GOS and AOS, one step at a time. Each step's check (read-only) and actions run ON the
// board (board.ts, inside the m20tool there); the laptop only orders them, and prints the same actions as the plan.
import {
    type Action,
    active,
    at,
    blockCurrent,
    changedPaths,
    describe,
    enabled,
    exec,
    exists,
    killAll,
    online,
    type Params,
    perform,
    processes,
    put,
    readText,
    removeFiles,
    sameFile,
    untgz,
} from "./board.ts"
import { CHRONY_CONF, CHRONY_ORIGINAL, effectiveLines, withoutDimosClock } from "./chrony.ts"
import { AOS_IP, BOARD_BIN, BOARD_PASSWORD, GOS_IP, NOS_IP, OLD_CLI, VERSION } from "./dog.ts"
import {
    DIMOS_CHECKOUT,
    HOST_DEST,
    HOST_OWN_DROPIN,
    hostUnits,
    M20_ASSETS,
    STAGED_REVISION,
    STARTED_REVISION,
    UNIT_DIR,
    UV,
    UV_PYTHON,
} from "./dimos_host.ts"
import { MASK } from "./scripts.ts"
import { policies, POLICIES_ZIP, POLICY_DIR } from "./policies.ts"
import { AUTOSTART_UNIT, M20_RUN, M20_RUN_UNIT, M20_RUN_UNIT_TEXT, RUN_ARGS_FILE } from "./boot_mode.ts"

export type BoardName = "GOS" | "AOS"

/** the pinned Deno our board services run on (their units' ExecStart), installed by the deno step */
export const DENO = "/usr/local/bin/deno"
const DENO_RUN = [DENO, "run", "--no-remote", "--cached-only", "--no-lock", "--no-config", "--no-prompt", "-A"]
/** network-safety, compiled (no Deno needed, so no Deno change can break it) */
export const NETWORK_SAFETY_BIN = "/usr/local/libexec/m20-network-safety"
export type CheckResult = { todos: string[]; data?: unknown }
export type BoardStep = {
    id: string
    board: BoardName
    title: string
    /** check and apply need root (sudo) */
    root: boolean
    check: (p: Params) => Promise<CheckResult>
    actions: (p: Params) => Action[]
    /** undoing it (`m20tool setup-step <id> --revert`): what is left to undo, and the actions (no-ops once undone) */
    revert?: { check: (p: Params) => Promise<string[]>; actions: (p: Params) => Action[] }
}

export const fileText = (path: string) => Deno.readTextFileSync(new URL(`./board_files/${path}`, import.meta.url))

/** ~/.local/bin/m20 is the shim earlier installs put there (a script running m20tool), not someone's own CLI */
const oldWrapper = () => readText(OLD_CLI)?.includes(`exec ${BOARD_BIN}`) ?? false

type FileSpec = { path: string; content: string | Uint8Array; mode: number; owner?: "user" }
const file = (path: string, source: string, mode: number, owner?: "user"): FileSpec => ({
    path,
    content: fileText(source),
    mode,
    owner,
})
const binaryFile = (path: string, source: string, mode: number): FileSpec => ({
    path,
    content: Deno.readFileSync(new URL(`./board_files/${source}`, import.meta.url)),
    mode,
})
const putAll = (files: FileSpec[]): Action[] => files.map((f) => ({ kind: "put", ...f }))
const sys = (...argv: string[]): Action => ({ kind: "exec", argv })
const sysMaybe = (...argv: string[]): Action => ({ kind: "exec", argv, okCodes: [0, 1, 2, 3, 4, 5, 6, 7, 8] })
const filesDiffer = (files: FileSpec[]) =>
    files.filter((f) => !sameFile(f.path, f.content)).map((f) => `${f.path} missing or different`)
const stillThere = (...paths: string[]) => paths.filter(exists).map((path) => `old ${path} still there`)
const removeAll = (...paths: string[]): Action => ({
    kind: "do",
    text: `remove the old ${paths.join(", ")} (if there)`,
    run: () => paths.filter(exists).forEach((path) => Deno.removeSync(at(path))),
})
const notEnabled = async (...units: string[]) =>
    (await Promise.all(units.map(async (u) => ((await enabled(u)) ? "" : `${u} not enabled`)))).filter(Boolean)
/** systemctl daemon-reload, only when a unit file changed in this step */
const daemonReload = (): Action => ({
    kind: "exec",
    argv: ["systemctl", "daemon-reload"],
    ifChanged: /^\/etc\/systemd\/system\//,
})

/**
 * `actions` only when the live state needs them (checked on the board when it runs). `live[name]`, which the step's
 * check reports, lets the plan say ahead of time whether they will run.
 */
function onlyIf(
    p: Params,
    name: string,
    needed: () => Promise<boolean>,
    whyNot: string,
    actions: Action[],
): Action {
    const text = actions.map(describe).join("; ")
    return {
        kind: "do",
        text: p.live?.[name] === false
            ? `nothing to do, ${whyNot} (not run: ${text})`
            : p.live?.[name] === true
            ? text
            : `${text} (only if needed: skipped when ${whyNot})`,
        run: async () => {
            if (await needed()) {
                await perform(actions, (line) => console.error(line))
            }
        },
    }
}
const notEnabledNow = async (unit: string) => !(await enabled(unit))
/** each live check's answer (true = its actions are needed), for the plan */
const liveAnswers = async (checks: Record<string, () => Promise<boolean>>) =>
    Object.fromEntries(await Promise.all(Object.entries(checks).map(async ([name, f]) => [name, await f()])))

const clockTodo = () =>
    new Date().getUTCFullYear() >= 2025
        ? []
        : [`the clock says ${new Date().toISOString().slice(0, 10)} (PTP's 2024 time base)`]

// ---------------------------------------------------------------------------------------------------- keys, docs

function authorizedKey(id: string, board: BoardName, title: string, key: (p: Params) => string | undefined): BoardStep {
    const path = "/home/user/.ssh/authorized_keys"
    const has = (k: string) => (readText(path) ?? "").split("\n").some((line) => line.trim() === k.trim())
    return {
        id,
        board,
        title,
        root: false,
        check: (p) =>
            Promise.resolve(
                key(p)
                    ? { todos: has(key(p)!) ? [] : ["key not in ~/.ssh/authorized_keys"] }
                    : { todos: [], data: { missing: "no key to trust (the step that makes it was skipped)" } },
            ),
        actions: (p) => [{
            kind: "do",
            text: `append the key to ${path} (~/.ssh mode 700, the file 600)`,
            run: () => {
                const k = key(p)?.trim()
                if (!k || has(k)) {
                    return
                }
                Deno.mkdirSync(at("/home/user/.ssh"), { recursive: true, mode: 0o700 })
                const text = readText(path) ?? ""
                Deno.writeTextFileSync(at(path), `${text}${text && !text.endsWith("\n") ? "\n" : ""}${k}\n`, {
                    mode: 0o600,
                })
            },
        }],
    }
}

function docs(board: BoardName): BoardStep {
    const agents = [
        `# ${board}: a board of a Deep Robotics M20 robot dog`,
        "",
        `Read ~/readme/ before changing anything here: start with ~/readme/README.md (the boards, the network layout and its quirks, the network-safety service, the DDS-flood firewall, m20tool, recovery)${
            board === "AOS" ? "; ~/readme/network_safety.md is the hotspot/Wi-Fi service on this board" : ""
        }.`,
        "",
        "Networking quirks: never cycle or restart Wi-Fi, NetworkManager, network interfaces, routes or network services, and never reboot, without a human's OK (it has locked everyone out of the dog twice). AOS drops DDS multicast (UDP 7400-7700) on wlan0 on purpose: keep it. Robot: `m20tool status` is read-only; anything that moves it only when a person asks.",
    ].join("\n")
    const claude = "See [~/AGENTS.md](AGENTS.md): this machine's setup and its rules.\n\n@AGENTS.md"
    const blocks: [string, string][] = [
        ["/home/user/readme/README.md", fileText("both/readme_README.md")],
        ["/home/user/AGENTS.md", agents],
        ["/home/user/CLAUDE.local.md", claude],
    ]
    return {
        id: `${board.toLowerCase()}/docs`,
        board,
        title: `${board}: docs for people and agents (~/readme/README.md, ~/AGENTS.md, ~/CLAUDE.local.md)`,
        root: false,
        check: () =>
            Promise.resolve({
                todos: blocks.filter(([path, body]) => !blockCurrent(path, body)).map(([path]) =>
                    `${path}: no current m20tool block`
                ),
            }),
        actions: () => blocks.map(([path, body]) => ({ kind: "block", path, body })),
    }
}

// ---------------------------------------------------------------------------------------------------- GOS

const USB_FILES = () => [
    file("/etc/modprobe.d/blacklist-r8152.conf", "gos/blacklist-r8152.conf", 0o644),
    file("/usr/local/bin/usb-ethernet-up", "gos/usb-ethernet-up", 0o755),
    file("/etc/systemd/system/usb-ethernet.service", "gos/usb-ethernet.service", 0o644),
    file("/etc/udev/rules.d/90-usb-ethernet.rules", "gos/90-usb-ethernet.rules", 0o644),
]

/** the RTL8153 adapter is plugged in (its USB vendor:product) */
function usbAdapterPresent(): boolean {
    try {
        for (const entry of Deno.readDirSync(at("/sys/bus/usb/devices"))) {
            const dir = `/sys/bus/usb/devices/${entry.name}`
            if (`${readText(`${dir}/idVendor`)?.trim()}:${readText(`${dir}/idProduct`)?.trim()}` === "0bda:8153") {
                return true
            }
        }
    } catch {
        // no USB bus
    }
    return false
}
const ipv4 = async () => (await exec(["ip", "-o", "-4", "addr", "show"])).stdout
const defaultRoutes = async () => (await exec(["ip", "route", "show", "default"])).stdout

const USB_LIVE = (p: Params) => ({
    // re-running the link only helps when the adapter is there and its link isn't up as usb-ethernet-up sets it
    usbRestart: async () =>
        !p.onCable && usbAdapterPresent() &&
        !((await ipv4()).includes("192.168.3.2/24") && (await defaultRoutes()).includes("via 192.168.3.1")),
    usbEnable: () => notEnabledNow("usb-ethernet.service"),
})

const usbEthernet: BoardStep = {
    id: "gos/usb-ethernet",
    board: "GOS",
    title:
        "GOS: USB-Ethernet fallback (any RTL8153 USB-C adapter -> GOS 192.168.3.2, shares its internet with the other boards)",
    root: true,
    check: async (p) => ({
        todos: [...filesDiffer(USB_FILES()), ...(await notEnabled("usb-ethernet.service"))],
        data: { live: await liveAnswers(USB_LIVE(p)) },
    }),
    actions: (p) => [
        ...putAll(USB_FILES()),
        { kind: "exec", argv: ["udevadm", "control", "--reload"], ifChanged: /^\/etc\/udev\// },
        daemonReload(),
        onlyIf(p, "usbEnable", USB_LIVE(p).usbEnable, "it's already enabled", [
            sys("systemctl", "enable", "usb-ethernet.service"),
        ]),
        // never while we're on the cable: a restart would drop this very link for a moment
        onlyIf(
            p,
            "usbRestart",
            USB_LIVE(p).usbRestart,
            p.onCable ? "this computer is on the cable" : "no adapter is plugged in, or its link is already up",
            [sysMaybe("rmmod", "r8152"), sysMaybe("systemctl", "restart", "usb-ethernet.service")],
        ),
    ],
}

/** network-safety's config on each board; the role is the only key setup sets (the tool writes the rest) */
const SAFETY_CONFIG = "/home/user/readme/network_safety/config.json"
const GOS_SAFETY_FILES = () => [
    file("/home/user/readme/network_safety.md", "aos/network_safety.md", 0o644, "user"),
    file("/etc/systemd/system/network-safety.service", "gos/network-safety.service", 0o644),
]
/** what network-safety's gos role replaced: the one-shot default route via AOS */
const OLD_AOS_UPLINK = ["/etc/systemd/system/aos-uplink.service", "/usr/local/bin/aos-uplink-up"]

/** the config's role, or null when there is no readable config */
function safetyRole(): string | null {
    try {
        return JSON.parse(readText(SAFETY_CONFIG) ?? "")?.role ?? "aos"
    } catch {
        return null
    }
}

// GOS's network-safety (the same compiled tool, role gos): the uplink choice, the dongle as warm standby; restarted on a
// change (GOS has no wlan0 to lose; the routes stay through a restart)
const gosNetworkSafety: BoardStep = {
    id: "gos/network-safety",
    board: "GOS",
    title:
        `GOS: network-safety (role gos), compiled at ${NETWORK_SAFETY_BIN}: the default route via AOS, the USB Wi-Fi dongle taking over (with Tailscale) while that path is down; replaces aos-uplink`,
    root: true,
    check: async (p) => {
        const changed = [
            ...filesDiffer(GOS_SAFETY_FILES()),
            ...((await sha256(NETWORK_SAFETY_BIN)) === p.networkSafetySha256
                ? []
                : [`${NETWORK_SAFETY_BIN} missing or not this build`]),
            ...(safetyRole() === "gos" ? [] : [`${SAFETY_CONFIG}: role isn't gos`]),
        ]
        return {
            todos: [
                ...changed,
                ...OLD_AOS_UPLINK.filter(exists).map((path) => `old ${path} still there`),
                ...(await notEnabled("network-safety.service")),
                ...((await active("network-safety.service")) ? [] : ["network-safety.service not running"]),
            ],
            data: { live: { restart: changed.length > 0 } },
        }
    },
    actions: (p) => [
        {
            kind: "do",
            text:
                `(only when it differs) install the uploaded compiled network-safety as ${NETWORK_SAFETY_BIN} (755); remove the upload`,
            run: () => {
                if (p.upload) {
                    Deno.mkdirSync(at("/usr/local/libexec"), { recursive: true })
                    put(NETWORK_SAFETY_BIN, Deno.readFileSync(at(p.upload)), 0o755)
                    Deno.removeSync(at(p.upload))
                }
            },
        },
        ...putAll(GOS_SAFETY_FILES()),
        {
            kind: "do",
            text: `${SAFETY_CONFIG}: role gos (the tool fills in the rest)`,
            run: () => {
                if (safetyRole() !== "gos") {
                    let config: Record<string, unknown> = {}
                    try {
                        config = JSON.parse(readText(SAFETY_CONFIG) ?? "{}")
                    } catch {
                        // unreadable: start from the tool's defaults
                    }
                    const info = Deno.statSync(at("/home/user"))
                    Deno.mkdirSync(at("/home/user/readme/network_safety"), { recursive: true })
                    Deno.chownSync(at("/home/user/readme/network_safety"), info.uid!, info.gid!)
                    put(SAFETY_CONFIG, JSON.stringify({ ...config, role: "gos" }, null, 4) + "\n", 0o644)
                }
            },
        },
        {
            kind: "do",
            text:
                "stop and disable the old aos-uplink.service and remove it and aos-uplink-up (the route it set stays)",
            run: async () => {
                if (exists(OLD_AOS_UPLINK[0])) {
                    await exec(["systemctl", "disable", "aos-uplink.service"])
                }
                removeFiles(OLD_AOS_UPLINK.filter(exists))
            },
        },
        daemonReload(),
        sys("systemctl", "enable", "network-safety.service"),
        {
            kind: "do",
            text:
                "systemctl restart network-safety.service if anything above changed, else start it if it isn't running",
            run: async () => {
                if (p.live?.restart) {
                    await exec(["systemctl", "restart", "network-safety.service"])
                } else if (!(await active("network-safety.service"))) {
                    await exec(["systemctl", "start", "network-safety.service"])
                }
            },
        },
    ],
    revert: {
        check: async () => [
            ...(exists("/etc/systemd/system/network-safety.service") ? ["network-safety.service is there"] : []),
            ...((await active("network-safety.service")) ? ["network-safety.service running"] : []),
        ],
        actions: () => [
            {
                kind: "do",
                text: "stop and disable network-safety.service (the routes it set stay until the next boot)",
                run: async () => {
                    await exec(["systemctl", "disable", "--now", "network-safety.service"])
                },
            },
            unput("/etc/systemd/system/network-safety.service"),
            daemonReload(),
        ],
    },
}

// ---------------------------------------------------------------------------------------------------- both

function deno(board: BoardName): BoardStep {
    return {
        id: `${board.toLowerCase()}/deno`,
        board,
        title: `${board}: Deno at ${DENO} (what our board services run on; one that's already there is kept)`,
        root: true,
        check: async () => ({ todos: (await exec([DENO, "--version"])).code === 0 ? [] : [`no working ${DENO}`] }),
        actions: (p) => [{
            kind: "do",
            text: `install the uploaded deno 2.9.8 aarch64 as ${DENO} (755); remove the upload`,
            run: () => {
                if (p.upload) {
                    put(DENO, Deno.readFileSync(at(p.upload)), 0o755)
                    Deno.removeSync(at(p.upload))
                }
            },
        }],
    }
}

const TIME_FILES = (aos: boolean) => [
    file("/usr/local/bin/real-time-offset", "both/real-time-offset", 0o755),
    file("/etc/systemd/system/real-time-offset.service", "both/real-time-offset.service", 0o644),
    file("/etc/systemd/system/real-time-offset.timer", "both/real-time-offset.timer", 0o644),
    file("/etc/systemd/system/phc2sys.service.d/real-time.conf", "both/phc2sys-real-time.conf", 0o644),
    ...(aos ? [file("/etc/default/real-time-offset", "aos/real-time-offset.default", 0o644)] : []),
]

const TIME_LIVE = {
    timerEnable: async () => !(await enabled("real-time-offset.timer")) || !(await active("real-time-offset.timer")),
    offsetNow: () => Promise.resolve(clockTodo().length > 0),
}

/** a hand-made PTP setup's systemd drop-ins (not ours: e.g. m20time.conf, AOS's system clock copied to the PHC so
 * AOS is the time master): their paths and ExecStarts, or null when there's none */
function handMadePtp(): string | null {
    const found: string[] = []
    for (const unit of ["phc2sys", "ptp4l"]) {
        const dir = `/etc/systemd/system/${unit}.service.d`
        let names: string[] = []
        try {
            names = [...Deno.readDirSync(at(dir))].map((e) => e.name).filter((n) => n.endsWith(".conf")).sort()
        } catch {
            continue
        }
        for (const name of names.filter((n) => n !== "real-time.conf")) {
            const start = (readText(`${dir}/${name}`) ?? "").split("\n").map((l) => l.trim())
                .filter((l) => /^ExecStart=./.test(l)).at(-1)
            if (start) {
                found.push(`${dir}/${name} (${start.slice("ExecStart=".length)})`)
            }
        }
    }
    if (!found.length) {
        return null
    }
    const master = found.some((f) => /phc2sys.*-s CLOCK_REALTIME/.test(f))
        ? ": this board's clock is the time master"
        : ""
    return `a hand-made PTP setup is there${master}; not overriding it: ${found.join("; ")}`
}

function time(board: BoardName): BoardStep {
    const aos = board === "AOS"
    return {
        id: `${board.toLowerCase()}/time`,
        board,
        title: aos
            ? "AOS: real time (asks GOS for the offset over ssh as root, so it gets a root ssh key)"
            : "GOS: real time (the robot's PTP time base stays as is; phc2sys gets an offset)",
        root: true,
        check: async () => {
            const handMade = handMadePtp()
            return handMade ? { todos: [], data: { missing: handMade } } : await timeCheck()
        },
        // never over a hand-made setup, even run on its own (board-step ... apply)
        actions: (p) => handMadePtp() ? [] : timeActions(p),
    }
    async function timeCheck() {
        return {
            todos: [
                ...filesDiffer(TIME_FILES(aos)),
                ...stillThere("/usr/local/bin/phc2sys-real-time"),
                ...(await notEnabled("real-time-offset.timer")),
                ...(aos && !exists("/root/.ssh/id_ed25519.pub") ? ["AOS has no root ssh key"] : []),
                ...(aos ? [] : clockTodo()),
            ],
            data: {
                rootKey: aos ? readText("/root/.ssh/id_ed25519.pub")?.trim() : undefined,
                live: await liveAnswers(TIME_LIVE),
            },
        }
    }
    function timeActions(p: Params): Action[] {
        return [
            {
                kind: "do",
                text:
                    "first, /run/phc2sys-offset.env = PHC2SYS_OFFSET=<the offset phc2sys runs with now, /run/phc2sys-offset> (if it isn't already), so a phc2sys restart under the new drop-in keeps it",
                run: () => {
                    const current = (readText("/run/phc2sys-offset") ?? "0").trim()
                    const env = `PHC2SYS_OFFSET=${/^-?\d+$/.test(current) ? current : "0"}\n`
                    if (readText("/run/phc2sys-offset.env") !== env) {
                        Deno.writeTextFileSync(at("/run/phc2sys-offset.env"), env)
                    }
                },
            },
            ...putAll(TIME_FILES(aos)),
            removeAll("/usr/local/bin/phc2sys-real-time"),
            ...(aos
                ? [{
                    kind: "do" as const,
                    text: `ssh-keygen -q -t ed25519 -N '' -f /root/.ssh/id_ed25519 (only if there's no root key)`,
                    run: async () => {
                        if (!exists("/root/.ssh/id_ed25519")) {
                            Deno.mkdirSync(at("/root/.ssh"), { recursive: true, mode: 0o700 })
                            const r = await exec([
                                "ssh-keygen",
                                "-q",
                                "-t",
                                "ed25519",
                                "-N",
                                "",
                                "-f",
                                "/root/.ssh/id_ed25519",
                            ])
                            if (r.code !== 0) {
                                throw new Error(`ssh-keygen: ${r.stderr}`)
                            }
                        }
                    },
                }]
                : []),
            daemonReload(),
            onlyIf(p, "timerEnable", TIME_LIVE.timerEnable, "the timer is already enabled and running", [
                sys("systemctl", "enable", "--now", "real-time-offset.timer"),
            ]),
            onlyIf(p, "offsetNow", TIME_LIVE.offsetNow, "the clock is already on real time (the timer keeps it so)", [
                sysMaybe("systemctl", "start", "real-time-offset.service"),
            ]),
        ]
    }
}

/** AOS, after GOS trusts its root key: the offset now, and the clock checked */
const aosTimeStart: BoardStep = {
    id: "aos/time-start",
    board: "AOS",
    title: "AOS: clock on real time (offset fetched from GOS)",
    root: true,
    check: async () => {
        const handMade = handMadePtp()
        return handMade
            ? { todos: [], data: { missing: handMade } }
            : { todos: clockTodo(), data: { live: await liveAnswers({ offsetNow: TIME_LIVE.offsetNow }) } }
    },
    actions: (p) =>
        handMadePtp() ? [] : [
            onlyIf(p, "offsetNow", TIME_LIVE.offsetNow, "the clock is already on real time", [
                sysMaybe("systemctl", "start", "real-time-offset.service"),
            ]),
        ],
}

function tailscale(board: BoardName): BoardStep {
    const host = board === "GOS" ? "m20-gos" : "m20-aos"
    return {
        id: `${board.toLowerCase()}/tailscale`,
        board,
        title: `${board}: Tailscale (as ${host}; the first time it prints a login link)`,
        root: true,
        check: async () => ({
            todos: [
                ...(exists("/usr/bin/tailscale") && exists("/usr/sbin/tailscaled") ? [] : ["tailscale not installed"]),
                ...(await notEnabled("tailscaled")),
                ...((await exec(["tailscale", "status"])).code === 0 ? [] : ["not logged in to Tailscale"]),
            ],
            data: {
                live: await liveAnswers({
                    tailscaledEnable: async () => !(await enabled("tailscaled")) || !(await active("tailscaled")),
                }),
            },
        }),
        actions: (p) => [
            {
                kind: "do",
                text:
                    "(only when not installed) unpack the uploaded tailscale arm64 tarball: tailscale -> /usr/bin, tailscaled -> /usr/sbin, systemd/tailscaled.service -> /etc/systemd/system, tailscaled.defaults -> /etc/default/tailscaled (if missing); remove the upload",
                run: async () => {
                    if (!p.upload) {
                        return
                    }
                    const dir = Deno.makeTempDirSync({ prefix: "m20tool-tailscale-" })
                    try {
                        await untgz(p.upload, dir)
                        put("/usr/bin/tailscale", Deno.readFileSync(at(`${dir}/tailscale`)), 0o755)
                        put("/usr/sbin/tailscaled", Deno.readFileSync(at(`${dir}/tailscaled`)), 0o755)
                        put(
                            "/etc/systemd/system/tailscaled.service",
                            Deno.readFileSync(at(`${dir}/systemd/tailscaled.service`)),
                            0o644,
                        )
                        if (!exists("/etc/default/tailscaled")) {
                            put(
                                "/etc/default/tailscaled",
                                Deno.readFileSync(at(`${dir}/systemd/tailscaled.defaults`)),
                                0o644,
                            )
                        }
                    } finally {
                        Deno.removeSync(at(dir), { recursive: true })
                        Deno.removeSync(at(p.upload))
                    }
                },
            },
            daemonReload(),
            onlyIf(
                p,
                "tailscaledEnable",
                async () => !(await enabled("tailscaled")) || !(await active("tailscaled")),
                "tailscaled is already enabled and running",
                [sys("systemctl", "enable", "--now", "tailscaled")],
            ),
            {
                kind: "do",
                text:
                    `(only when not logged in) tailscale up --accept-dns=false --hostname=${host}, its login link shown here`,
                run: () => {},
            },
        ],
    }
}

/** `tailscale up`, with the terminal attached (board-step's interactive mode) */
export const tailscaleUpArgv = (
    board: BoardName,
) => ["tailscale", "up", "--accept-dns=false", `--hostname=${board === "GOS" ? "m20-gos" : "m20-aos"}`]

function sameBinary(installed: string, running: string): boolean {
    try {
        const a = Deno.readFileSync(at(installed))
        const b = Deno.readFileSync(running)
        return a.length === b.length && a.every((v, i) => v === b[i])
    } catch {
        return false
    }
}

/** what put() writes first, beside BOARD_BIN */
const NEW_BIN = `${BOARD_BIN}.m20tool-new`
/** `path` is a mount point of its own (a bind-mounted wrapper): it can't be renamed over */
const bindMounted = async (path: string) => (await exec(["findmnt", "-n", "--mountpoint", at(path)])).code === 0

function selfInstall(board: BoardName): BoardStep {
    return {
        id: `${board.toLowerCase()}/self-install`,
        board,
        title: `${board}: m20tool (${BOARD_BIN})`,
        root: true,
        check: async () => {
            const version = (await exec([BOARD_BIN, "--version"])).stdout
            // this version, or byte for byte the m20tool running this check
            const same = version === `m20tool ${VERSION}` || sameBinary(BOARD_BIN, Deno.execPath())
            const mounted = await bindMounted(BOARD_BIN)
            const todos = [
                ...(same || mounted ? [] : [`${BOARD_BIN} is ${version || "missing"}, not ${VERSION}`]),
                ...(exists(NEW_BIN) ? [`a leftover ${NEW_BIN}`] : []),
                ...(oldWrapper() ? [`${OLD_CLI} is the old m20 wrapper`] : []),
            ]
            return !todos.length && mounted && !same
                ? { todos, data: { missing: `m20tool is bind-mounted (a wrapper); not replaced` } }
                : { todos }
        },
        actions: () => [
            {
                kind: "do",
                text: `remove a leftover ${NEW_BIN} (an earlier copy that couldn't replace it)`,
                run: () => {
                    if (exists(NEW_BIN)) {
                        Deno.removeSync(at(NEW_BIN))
                    }
                },
            },
            {
                kind: "do",
                text: `copy this m20tool to ${BOARD_BIN} (mode 755), unless ${BOARD_BIN} is bind-mounted (a wrapper)`,
                run: async () => {
                    if (Deno.execPath() !== BOARD_BIN && !(await bindMounted(BOARD_BIN))) {
                        put(BOARD_BIN, Deno.readFileSync(at(Deno.execPath())), 0o755)
                    }
                },
            },
            {
                kind: "do",
                text: `remove the old m20 wrapper ${OLD_CLI} (callers use m20tool)`,
                run: () => {
                    if (oldWrapper()) {
                        Deno.removeSync(at(OLD_CLI))
                    }
                },
            },
        ],
    }
}

// ---------------------------------------------------------------------------------------------------- AOS

const aosRoute: BoardStep = {
    id: "aos/route",
    board: "AOS",
    title: "internet for AOS through GOS while setting up (a route until reboot; removed at the end)",
    root: true,
    check: async () => ({ todos: (await online()) ? [] : ["AOS has no internet"] }),
    actions: () => [{
        kind: "do",
        text:
            `ip route replace default via ${GOS_IP} dev <the 10.21.31.x interface> metric 700; resolvectl dns <it> 1.1.1.1 8.8.8.8`,
        run: async () => {
            const dev = Deno.networkInterfaces().find((i) => i.address.startsWith("10.21.31."))?.name
            if (!dev) {
                throw new Error("no 10.21.31.x interface")
            }
            const r = await exec(["ip", "route", "replace", "default", "via", GOS_IP, "dev", dev, "metric", "700"])
            if (r.code !== 0) {
                throw new Error(`ip route: ${r.stderr}`)
            }
            await exec(["resolvectl", "dns", dev, "1.1.1.1", "8.8.8.8"])
        },
    }],
}

const dropRoute: BoardStep = {
    id: "aos/drop-route",
    board: "AOS",
    title: "AOS: the setup-time route via GOS removed",
    root: false,
    check: async () => ({
        todos: (await exec(["ip", "route", "show", "default"])).stdout.includes(`via ${GOS_IP}`)
            ? ["AOS still has the setup-time route via GOS"]
            : [],
    }),
    actions: () => [sysMaybe("ip", "route", "del", "default", "via", GOS_IP)],
}

const HOST_START = "/opt/robot/scripts/board_resources/wifi/host_start.sh"
const AP_START = "/opt/robot/scripts/board_resources/wifi/ap_start.sh"
const VENDOR_LINE = /^[ \t]*(\/opt\/robot\/scripts\/wifi\/loop_start_ap\.sh.*)$/m
const VENDOR_LOOP = /loop_start_ap\.sh/

const vendor: BoardStep = {
    id: "aos/vendor",
    board: "AOS",
    title:
        "AOS: the vendor's hotspot babysitter off (comments out loop_start_ap.sh in host_start.sh, after a backup; start.service stays: it also starts PTP and eth2)",
    root: true,
    check: async () => ({
        todos: [
            ...(VENDOR_LINE.test(readText(HOST_START) ?? "")
                ? ["host_start.sh still starts the vendor's hotspot loop"]
                : []),
            ...(exists(`${HOST_START}.orig-before-network-safety`) ? [] : ["no backup of host_start.sh"]),
            ...(processes(VENDOR_LOOP).length ? ["the vendor's hotspot loop is running"] : []),
            ...((await enabled("m20-wifi-deadman")) ? ["m20-wifi-deadman is enabled"] : []),
            ...(exists("/etc/m20-hotspot-off") ? ["/etc/m20-hotspot-off exists"] : []),
            ...((readText(AP_START) ?? "").includes("m20-hotspot-off")
                ? ["ap_start.sh has the hotspot-off guard"]
                : []),
        ],
    }),
    actions: () => [
        {
            kind: "do",
            text:
                `back up ${HOST_START} as host_start.sh.orig-before-network-safety (once), then comment out its loop_start_ap.sh line`,
            run: () => {
                const backup = `${HOST_START}.orig-before-network-safety`
                if (!exists(backup)) {
                    Deno.copyFileSync(at(HOST_START), at(backup))
                }
                const text = readText(HOST_START)!
                if (VENDOR_LINE.test(text)) {
                    put(
                        HOST_START,
                        text.replace(
                            VENDOR_LINE,
                            "# network-safety: vendor hotspot babysitter off (backup: host_start.sh.orig-before-network-safety)\n# $1",
                        ),
                        Deno.statSync(at(HOST_START)).mode! & 0o777,
                    )
                }
            },
        },
        {
            kind: "do",
            text:
                "stop the running vendor loop (SIGTERM to each process whose /proc/<pid>/cmdline has loop_start_ap.sh)",
            run: () => killAll(VENDOR_LOOP),
        },
        {
            kind: "do",
            text:
                "an older setup's leftovers: systemctl disable --now m20-wifi-deadman (if enabled), remove /etc/m20-hotspot-off, restore ap_start.sh from .orig-before-hotspot-flag (if it has the guard)",
            run: async () => {
                if (await enabled("m20-wifi-deadman")) {
                    await exec(["systemctl", "disable", "--now", "m20-wifi-deadman"])
                }
                if (exists("/etc/m20-hotspot-off")) {
                    Deno.removeSync(at("/etc/m20-hotspot-off"))
                }
                const original = `${AP_START}.orig-before-hotspot-flag`
                if ((readText(AP_START) ?? "").includes("m20-hotspot-off") && exists(original)) {
                    Deno.copyFileSync(at(original), at(AP_START))
                }
            },
        },
    ],
}

const SAFETY_FILES = () => [
    file("/home/user/readme/network_safety.md", "aos/network_safety.md", 0o644, "user"),
    file("/etc/systemd/system/network-safety.service", "aos/network-safety.service", 0o644),
]
const OLD_SAFETY = [
    "/home/user/readme/network_safety/main.js",
    "/home/user/readme/network_safety/network-safety.service",
]

async function sha256(path: string): Promise<string> {
    try {
        const digest = await crypto.subtle.digest("SHA-256", Deno.readFileSync(at(path)))
        return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("")
    } catch {
        return ""
    }
}

/** Never restarted here: a restart brings the hotspot up (ExecStopPost). A running old one switches to the new unit at
 * its next restart (crash, watchdog, boot); started only when it isn't running. */
const networkSafety: BoardStep = {
    id: "aos/network-safety",
    board: "AOS",
    title:
        `AOS: network-safety, compiled at ${NETWORK_SAFETY_BIN} (hotspot or Wi-Fi on wlan0, always falling back to the hotspot; ~/readme/network_safety.md)`,
    root: true,
    check: async (p) => ({
        todos: [
            ...filesDiffer(SAFETY_FILES()),
            ...((await sha256(NETWORK_SAFETY_BIN)) === p.networkSafetySha256
                ? []
                : [`${NETWORK_SAFETY_BIN} missing or not this build`]),
            ...stillThere(...OLD_SAFETY),
            ...(await notEnabled("network-safety.service")),
            ...((await active("network-safety.service")) ? [] : ["network-safety.service not running"]),
        ],
        data: { live: await liveAnswers({ nsEnable: () => notEnabledNow("network-safety.service") }) },
    }),
    actions: (p) => [
        {
            kind: "do",
            text:
                `(only when it differs) install the uploaded compiled network-safety as ${NETWORK_SAFETY_BIN} (755); remove the upload`,
            run: () => {
                if (p.upload) {
                    Deno.mkdirSync(at("/usr/local/libexec"), { recursive: true })
                    put(NETWORK_SAFETY_BIN, Deno.readFileSync(at(p.upload)), 0o755)
                    Deno.removeSync(at(p.upload))
                }
            },
        },
        ...putAll(SAFETY_FILES()),
        removeAll(...OLD_SAFETY),
        {
            kind: "do",
            text: "chown user:user /home/user/readme /home/user/readme/network_safety",
            run: () => {
                const info = Deno.statSync(at("/home/user"))
                for (const dir of ["/home/user/readme", "/home/user/readme/network_safety"]) {
                    Deno.mkdirSync(at(dir), { recursive: true })
                    Deno.chownSync(at(dir), info.uid!, info.gid!)
                }
            },
        },
        daemonReload(),
        onlyIf(p, "nsEnable", () => notEnabledNow("network-safety.service"), "it's already enabled", [
            sys("systemctl", "enable", "network-safety.service"),
        ]),
        {
            kind: "do",
            text:
                "systemctl start network-safety.service only if it isn't running (never a restart: that brings the hotspot up; a running one picks up the new unit at its next restart)",
            run: async () => {
                if (!(await active("network-safety.service"))) {
                    await exec(["systemctl", "start", "network-safety.service"])
                }
            },
        },
    ],
}

/** the RTL8851BU driver (static, from the R2 nix cache) as `rtl8851bu serve`: unit, network file, group passphrase */
export const USB_WIFI_BIN = "/usr/local/libexec/rtl8851bu/rtl8851bu"
const USB_WIFI_CONFIG = "/etc/rtl8851bu/config"
const USB_WIFI_UNIT = "rtl8851bu-go.service"
const USB_WIFI_UNIT_PATH = `/etc/systemd/system/${USB_WIFI_UNIT}`
/** the station-only unit setup shipped before serve (it ran the dongle as rtwlan0 alone) */
const OLD_USB_WIFI_UNIT = "rtl8851bu.service"
const OLD_USB_WIFI_UNIT_PATH = `/etc/systemd/system/${OLD_USB_WIFI_UNIT}`
/** the group's passphrase: made once, kept (the phone app has it) */
const USB_WIFI_GROUP_PW = "/etc/rtl8851bu-go/pw"
/** the dongle's own address, made once per dog and kept: every RTL8851BU may ship with the same efuse MAC */
const USB_WIFI_MAC = "/etc/rtl8851bu/mac"
const USB_WIFI_FILES = () => [file(USB_WIFI_UNIT_PATH, "gos/rtl8851bu-go.service", 0o644)]
/** ssid= and password= lines (`rtl8851bu ctl connect` rewrites them, and may add hostname=) */
const usbWifiConfig = (p: Params) => `ssid=${p.ssid}\npassword=${p.password ?? ""}\n`
const usbWifiConfigSame = (p: Params) => {
    const lines = (readText(USB_WIFI_CONFIG) ?? "").split("\n")
    return lines.includes(`ssid=${p.ssid}`) && lines.includes(`password=${p.password ?? ""}`)
}
/** a random locally administered unicast MAC (first byte xxxxxx10), as aa:bb:cc:dd:ee:ff */
export function randomDongleMac(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(6))
    bytes[0] = (bytes[0] & 0xfc) | 0x02
    return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join(":")
}

/** 20 letters and digits, as Android's own group owners use */
function groupPassphrase(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    return [...crypto.getRandomValues(new Uint8Array(20))].map((b) => chars[b % chars.length]).join("")
}

// group + fallback link (metric 4000) on one channel; restarted only on a change; the revert removes just the unit
const usbWifi: BoardStep = {
    id: "gos/usb-wifi",
    board: "GOS",
    title:
        `GOS: the RTL8851BU dongle as ${USB_WIFI_UNIT} (rtl8851bu serve: the phone's Wi-Fi Direct group on rtwlan0 plus a fallback link on rtwlan1, only a metric-4000 default, Tailscale kept off it)`,
    root: true,
    check: async (p) => {
        const changed = [
            ...((await sha256(USB_WIFI_BIN)) === p.usbWifiSha256 ? [] : [`${USB_WIFI_BIN} missing or not this build`]),
            ...filesDiffer(USB_WIFI_FILES()),
            ...(usbWifiConfigSame(p) ? [] : [`${USB_WIFI_CONFIG} missing or for another network`]),
            ...(exists(USB_WIFI_MAC) ? [] : [`${USB_WIFI_MAC} (the dongle's own MAC) missing`]),
        ]
        return {
            todos: [
                ...changed,
                ...(exists(USB_WIFI_GROUP_PW) ? [] : [`${USB_WIFI_GROUP_PW} (the group's passphrase) missing`]),
                ...(exists(OLD_USB_WIFI_UNIT_PATH) ? [`old ${OLD_USB_WIFI_UNIT_PATH} still there`] : []),
                ...(await notEnabled(USB_WIFI_UNIT)),
                ...((await active(USB_WIFI_UNIT)) ? [] : [`${USB_WIFI_UNIT} not running`]),
            ],
            data: { live: { restart: changed.length > 0 } },
        }
    },
    actions: (p) => [
        {
            kind: "do",
            text: `(only when it differs) install the uploaded rtl8851bu as ${USB_WIFI_BIN} (755); remove the upload`,
            run: () => {
                if (p.upload) {
                    Deno.mkdirSync(at("/usr/local/libexec/rtl8851bu"), { recursive: true })
                    put(USB_WIFI_BIN, Deno.readFileSync(at(p.upload)), 0o755)
                    Deno.removeSync(at(p.upload))
                }
            },
        },
        {
            kind: "do",
            text: `stop and disable the old ${OLD_USB_WIFI_UNIT} and remove its unit (if there)`,
            run: async () => {
                if (exists(OLD_USB_WIFI_UNIT_PATH)) {
                    await exec(["systemctl", "disable", "--now", OLD_USB_WIFI_UNIT])
                    removeFiles([OLD_USB_WIFI_UNIT_PATH])
                }
            },
        },
        ...putAll(USB_WIFI_FILES()),
        {
            kind: "do",
            text:
                `${USB_WIFI_CONFIG} (600, root only): ssid=${p.ssid} password=${MASK} (only when it names another network)`,
            run: () => {
                if (!usbWifiConfigSame(p)) {
                    Deno.mkdirSync(at("/etc/rtl8851bu"), { recursive: true, mode: 0o700 })
                    put(USB_WIFI_CONFIG, usbWifiConfig(p), 0o600)
                }
            },
        },
        {
            kind: "do",
            text:
                `${USB_WIFI_GROUP_PW} (600, root only): a new random passphrase for the group (only if missing: the phone app has it)`,
            run: () => {
                if (!exists(USB_WIFI_GROUP_PW)) {
                    Deno.mkdirSync(at("/etc/rtl8851bu-go"), { recursive: true, mode: 0o755 })
                    put(USB_WIFI_GROUP_PW, `${groupPassphrase()}\n`, 0o600)
                }
            },
        },
        {
            kind: "do",
            text:
                `${USB_WIFI_MAC} (644): a random locally administered MAC for the dongle (only if missing: its DHCP lease follows it)`,
            run: () => {
                if (!exists(USB_WIFI_MAC)) {
                    Deno.mkdirSync(at("/etc/rtl8851bu"), { recursive: true, mode: 0o700 })
                    put(USB_WIFI_MAC, `${randomDongleMac()}\n`, 0o644)
                }
            },
        },
        daemonReload(),
        sys("systemctl", "enable", USB_WIFI_UNIT),
        {
            kind: "do",
            text: `systemctl restart ${USB_WIFI_UNIT} if anything above changed, else start it if it isn't running`,
            run: async () => {
                if (p.live?.restart) {
                    await exec(["systemctl", "restart", USB_WIFI_UNIT])
                } else if (!(await active(USB_WIFI_UNIT))) {
                    await exec(["systemctl", "start", USB_WIFI_UNIT])
                }
            },
        },
    ],
    revert: {
        check: async () => [
            ...(exists(USB_WIFI_UNIT_PATH) ? [`${USB_WIFI_UNIT_PATH} is there`] : []),
            ...((await active(USB_WIFI_UNIT)) ? [`${USB_WIFI_UNIT} running`] : []),
        ],
        actions: () => [
            {
                kind: "do",
                text: `stop and disable ${USB_WIFI_UNIT} (if there; the radio powers off)`,
                run: async () => {
                    if (exists(USB_WIFI_UNIT_PATH) || (await active(USB_WIFI_UNIT))) {
                        await exec(["systemctl", "disable", "--now", USB_WIFI_UNIT])
                    }
                },
            },
            unput(USB_WIFI_UNIT_PATH),
            daemonReload(),
        ],
    },
}

const DDS_RULES = [["INPUT", "-i"], ["OUTPUT", "-o"], ["FORWARD", "-o"]]
const FIREWALL_FILES = () => [
    file("/usr/local/bin/office-nat", "aos/office-nat", 0o755),
    file("/etc/systemd/system/office-nat.service", "aos/office-nat.service", 0o644),
]

/** office-nat --check (the new script, run by the board's Deno) finds a rule missing; no Deno yet counts as missing */
async function natRulesMissing(): Promise<boolean> {
    const script = Deno.makeTempFileSync({ prefix: "m20tool-office-nat-" })
    try {
        Deno.writeTextFileSync(script, fileText("aos/office-nat"))
        return (await exec([...DENO_RUN, script, "--check"])).code !== 0
    } finally {
        Deno.removeSync(script)
    }
}

const firewall: BoardStep = {
    id: "aos/firewall",
    board: "AOS",
    title: "AOS: DDS-flood firewall (UDP 7400-7700 dropped on wlan0) + sharing AOS's Wi-Fi with GOS/NOS (office-nat)",
    root: true,
    check: async () => {
        const todos = [...filesDiffer(FIREWALL_FILES()), ...(await notEnabled("office-nat.service"))]
        for (const [chain, flag] of DDS_RULES) {
            const r = await exec([
                "iptables",
                "-C",
                chain,
                flag,
                "wlan0",
                "-p",
                "udp",
                "--dport",
                "7400:7700",
                "-j",
                "DROP",
            ])
            if (r.code !== 0) {
                todos.push(`no DDS drop rule: ${chain} ${flag} wlan0`)
            }
        }
        return {
            todos,
            data: {
                live: await liveAnswers({
                    natEnable: () => notEnabledNow("office-nat.service"),
                    natRun: natRulesMissing,
                }),
            },
        }
    },
    actions: (p) => [
        ...putAll(FIREWALL_FILES()),
        daemonReload(),
        onlyIf(p, "natEnable", () => notEnabledNow("office-nat.service"), "it's already enabled", [
            sys("systemctl", "enable", "office-nat.service"),
        ]),
        onlyIf(p, "natRun", natRulesMissing, "all 17 office-nat rules are already in place (office-nat --check)", [
            sys(...DENO_RUN, "/usr/local/bin/office-nat"),
        ]),
    ],
}

/** the saved Wi-Fi client profiles (not the hotspot), from `nmcli -t` (":" inside a name comes escaped) */
async function wifiProfiles(): Promise<string[]> {
    const out = (await exec(["nmcli", "-t", "-f", "NAME,TYPE", "connection", "show"])).stdout
    return out.split("\n").map((line) => line.split(/(?<!\\):/).map((f) => f.replaceAll("\\:", ":")))
        .filter(([name, type]) => type === "802-11-wireless" && name !== "myap50G").map(([name]) => name)
}
const field = async (profile: string, name: string, secrets = false) =>
    (await exec(["nmcli", ...(secrets ? ["-s"] : []), "-g", name, "connection", "show", profile])).stdout

async function wlanSsid(): Promise<string> {
    const current = (await exec(["nmcli", "-g", "GENERAL.CONNECTION", "device", "show", "wlan0"])).stdout
    return current ? await field(current, "802-11-wireless.ssid") : ""
}

async function findProfile(ssid: string): Promise<string | undefined> {
    for (const profile of await wifiProfiles()) {
        if ((await field(profile, "802-11-wireless.ssid")) === ssid) {
            return profile
        }
    }
}

const radioOff = async () => (await exec(["nmcli", "radio", "wifi"])).stdout !== "enabled"

const bands: BoardStep = {
    id: "aos/bands",
    board: "AOS",
    title: "AOS: Wi-Fi on both 2.4 GHz and 5 GHz (radio on; no saved network pinned to one band)",
    root: true,
    check: async () => {
        const todos: string[] = []
        if ((await exec(["nmcli", "radio", "wifi"])).stdout !== "enabled") {
            todos.push("the Wi-Fi radio is off")
        }
        for (const profile of await wifiProfiles()) {
            const band = await field(profile, "802-11-wireless.band")
            if (band) {
                todos.push(`${profile} only uses band ${band}`)
            }
        }
        const channels = (await exec(["iw", "list"])).stdout.split("\n").filter((l) => /\* \d{4}(\.0)? MHz/.test(l))
            .filter((l) => !l.includes("disabled"))
        if (!channels.some((l) => /\* 24\d\d/.test(l))) {
            todos.push("the radio has no 2.4 GHz channel enabled")
        }
        if (!channels.some((l) => /\* 5\d{3}/.test(l))) {
            todos.push("the radio has no 5 GHz channel enabled")
        }
        return { todos, data: { live: await liveAnswers({ radioOn: radioOff }) } }
    },
    actions: (p) => [
        onlyIf(p, "radioOn", radioOff, "the radio is already on", [sys("nmcli", "radio", "wifi", "on")]),
        {
            kind: "do",
            text: `nmcli connection modify <each saved network pinned to a band> 802-11-wireless.band ""`,
            run: async () => {
                for (const profile of await wifiProfiles()) {
                    if (await field(profile, "802-11-wireless.band")) {
                        await exec(["nmcli", "connection", "modify", profile, "802-11-wireless.band", ""])
                    }
                }
            },
        },
    ],
}

/** The password goes only to nmcli's stdin (its edit mode); plans show MASK. */
const wifi: BoardStep = {
    id: "aos/wifi",
    board: "AOS",
    title: "AOS: join the Wi-Fi asked for (saved for network-safety, which joins it) and verify it",
    root: true,
    check: async (p) => {
        const todos: string[] = []
        const found = await findProfile(p.ssid!)
        if (!found) {
            todos.push("no saved network for this SSID")
        } else if (p.password && (await field(found, "802-11-wireless-security.psk", true)) !== p.password) {
            todos.push("the saved password differs")
        }
        for (const profile of await wifiProfiles()) {
            if ((await field(profile, "connection.autoconnect")) !== "no") {
                todos.push(`${profile} autoconnects (would fight network-safety)`)
            }
        }
        const current = await wlanSsid()
        if (current !== p.ssid) {
            todos.push(`wlan0 is on ${current || "the hotspot / nothing"}, not this network`)
        } else if ((await exec(["ping", "-I", "wlan0", "-c1", "-W4", "1.1.1.1"])).code !== 0) {
            todos.push("joined, but no internet over wlan0")
        }
        return { todos }
    },
    actions: (p) => {
        const name = `m20tool-${(p.ssid ?? "").replace(/[^\w.-]/g, "_")}`
        return [
            {
                kind: "do",
                text:
                    `the saved network for "${p.ssid}" (else nmcli connection add type wifi ifname wlan0 con-name ${name} ssid '${p.ssid}' connection.autoconnect no), then nmcli connection modify <it> connection.autoconnect no 802-11-wireless.band ""` +
                    (p.password
                        ? `, then the password on nmcli's stdin: nmcli connection edit id <it>   <<< "set 802-11-wireless-security.key-mgmt wpa-psk / set 802-11-wireless-security.psk ${MASK} / save persistent / quit"`
                        : ""),
                run: async () => {
                    let profile = await findProfile(p.ssid!)
                    if (!profile) {
                        const r = await exec([
                            "nmcli",
                            "connection",
                            "add",
                            "type",
                            "wifi",
                            "ifname",
                            "wlan0",
                            "con-name",
                            name,
                            "ssid",
                            p.ssid!,
                            "connection.autoconnect",
                            "no",
                        ])
                        if (r.code !== 0) {
                            throw new Error(`nmcli connection add: ${r.stderr}`)
                        }
                        profile = name
                    }
                    await exec([
                        "nmcli",
                        "connection",
                        "modify",
                        profile,
                        "connection.autoconnect",
                        "no",
                        "802-11-wireless.band",
                        "",
                    ])
                    if (p.password) {
                        const r = await exec(
                            ["nmcli", "connection", "edit", "id", profile],
                            `set 802-11-wireless-security.key-mgmt wpa-psk\nset 802-11-wireless-security.psk ${p.password}\nsave persistent\nquit\n`,
                        )
                        if (r.code !== 0) {
                            throw new Error(`nmcli connection edit failed (exit ${r.code})`)
                        }
                    }
                },
            },
            {
                kind: "do",
                text: "saved networks never autoconnect: nmcli connection modify <each> connection.autoconnect no",
                run: async () => {
                    for (const profile of await wifiProfiles()) {
                        await exec(["nmcli", "connection", "modify", profile, "connection.autoconnect", "no"])
                    }
                },
            },
            {
                kind: "do",
                text:
                    `unless wlan0 is already on it: network-safety's config.json savedMode -> "wifiInternet", then systemctl restart network-safety (it takes the hotspot down, scans both bands, joins)`,
                run: async () => {
                    if ((await wlanSsid()) === p.ssid) {
                        return
                    }
                    const path = "/home/user/readme/network_safety/config.json"
                    try {
                        const config = JSON.parse(readText(path) ?? "{}")
                        config.savedMode = "wifiInternet"
                        Deno.writeTextFileSync(at(path), JSON.stringify(config, null, 4) + "\n")
                    } catch {
                        // network-safety rewrites a config it can't read
                    }
                    await exec(["systemctl", "restart", "network-safety"])
                },
            },
        ]
    },
}

// ---------------------------------------------------------------------------------------------------- cores

/** the device tree U-Boot loads (extlinux.conf's fdt line, links followed): its /chosen bootargs are the kernel's line */
function bootDtb(): string | null {
    const fdt = (readText("/boot/extlinux/extlinux.conf") ?? "").match(/^\s*fdt\s+(\S+)/m)?.[1]
    try {
        return fdt ? Deno.realPathSync(at(`/boot/${fdt.replace(/^\//, "")}`)) : null
    } catch {
        return null
    }
}
const ISOLCPUS = new TextEncoder().encode("isolcpus=")
/** the [start, end) bytes of the dtb's isolcpus=<list>, if it has one */
function isolcpusAt(bytes: Uint8Array): [number, number] | null {
    search: for (let i = 0; i + ISOLCPUS.length <= bytes.length; i++) {
        for (let j = 0; j < ISOLCPUS.length; j++) {
            if (bytes[i + j] !== ISOLCPUS[j]) {
                continue search
            }
        }
        let end = i + ISOLCPUS.length
        while (end < bytes.length && /[0-9,-]/.test(String.fromCharCode(bytes[end]))) {
            end++
        }
        return [i, end]
    }
    return null
}
const isolatedDtb = () => {
    const dtb = bootDtb()
    return dtb && isolcpusAt(Deno.readFileSync(dtb)) ? dtb : null
}
const DESKTOP_DROPINS = "/home/user/.config/systemd/user/dimos-desktop.service.d"
/** Desktop's drop-ins with a CPUAffinity line (one pinned every dimos run to the isolated cores, all on one of them) */
function pinnedDropins(): string[] {
    try {
        return [...Deno.readDirSync(at(DESKTOP_DROPINS))]
            .filter((e) => e.isFile && e.name.endsWith(".conf"))
            .map((e) => `${DESKTOP_DROPINS}/${e.name}`)
            .filter((path) => /^CPUAffinity=/m.test(readText(path) ?? ""))
    } catch {
        return []
    }
}

// GOS boots with isolcpus=4-7 (the vendor's image; nothing of theirs runs there on GOS): the scheduler never balances
// those cores, so whatever is pinned to them piles onto one. dimos then ran on core 4 alone.
const gosAllCores: BoardStep = {
    id: "gos/all-cores",
    board: "GOS",
    title:
        "GOS: dimos balanced over all 8 cores (isolcpus blanked in the boot device tree, from the next reboot; no CPUAffinity in Desktop's drop-ins)",
    root: true,
    check: () => {
        const dtb = isolatedDtb()
        return Promise.resolve({
            todos: [
                ...(dtb ? [`${dtb} boots with isolcpus`] : []),
                ...pinnedDropins().map((path) => `${path} pins Desktop's cores`),
            ],
        })
    },
    actions: () => [
        {
            kind: "do",
            text:
                "blank isolcpus=<list> in the boot device tree with spaces of the same length (bootargs keep their size, nothing else moves; the old file kept as .bak-m20tool-<time>); takes effect on the next reboot",
            run: () => {
                const dtb = isolatedDtb()
                if (!dtb) {
                    return
                }
                const bytes = Deno.readFileSync(dtb)
                const [start, end] = isolcpusAt(bytes)!
                const fixed = bytes.slice()
                fixed.fill(0x20, start, end)
                put(dtb, fixed, Deno.statSync(dtb).mode! & 0o777)
            },
        },
        {
            kind: "do",
            text:
                `drop the CPUAffinity lines from ${DESKTOP_DROPINS}/*.conf (old files kept as .bak-m20tool-<time>); Desktop picks it up when it next starts`,
            run: () => {
                for (const path of pinnedDropins()) {
                    const text = readText(path)!.split("\n").filter((line) => !/^CPUAffinity=/.test(line)).join("\n")
                    put(path, text, Deno.statSync(at(path)).mode! & 0o777, "user")
                }
            },
        },
    ],
}

const CAMERA_CORES = () => [
    file("/etc/systemd/system/m20-camera.service.d/big-cores.conf", "aos/m20-camera-big-cores.conf", 0o644),
]
const aosCameraCores: BoardStep = {
    id: "aos/camera-cores",
    board: "AOS",
    title: "AOS: the camera relay (m20-camera) on big cores 6-7 (a systemd drop-in; restarted only if it's running)",
    root: true,
    check: () => Promise.resolve({ todos: filesDiffer(CAMERA_CORES()) }),
    actions: () => [
        ...putAll(CAMERA_CORES()),
        daemonReload(),
        {
            kind: "exec",
            argv: ["systemctl", "try-restart", "m20-camera.service"],
            ifChanged: /m20-camera\.service\.d\//,
        },
    ],
}

// ---------------------------------------------------------------------------------------------------- vendor fixes

/** removes the files that are there (a daemon-reload after it sees them as changed) */
const unput = (...paths: string[]): Action => ({
    kind: "do",
    text: `remove ${paths.join(", ")} (those that are there)`,
    run: () => removeFiles(paths),
})

/**
 * Files that change vendor units from their next start (a reboot, or a vendor_mode): never restarted here, since
 * these units feed rl_deploy and an rl_deploy restart drops a standing robot. The revert removes them.
 */
function vendorFiles(id: string, board: BoardName, title: string, files: () => FileSpec[]): BoardStep {
    return {
        id,
        board,
        title,
        root: true,
        check: () => Promise.resolve({ todos: filesDiffer(files()) }),
        actions: () => [...putAll(files()), daemonReload()],
        revert: {
            check: () => Promise.resolve(files().filter((f) => exists(f.path)).map((f) => `${f.path} is there`)),
            actions: () => [unput(...files().map((f) => f.path)), daemonReload()],
        },
    }
}

const VENDOR_FIXES = "/opt/robot/vendor_fixes"
const CPUSET_UNITS = ["lio_perception", "rsdriver", "yesense", "height_map_nav"]
const CPUSET_FILES = () => [
    file(`${VENDOR_FIXES}/in_cpuset.sh`, "aos/vendor_fixes/in_cpuset.sh", 0o755),
    ...CPUSET_UNITS.map((unit) =>
        file(
            `/etc/systemd/system/${unit}.service.d/cpuset-6-7.conf`,
            `aos/vendor_fixes/cpuset-${unit}.conf`,
            0o644,
        )
    ),
]
// their launch scripts pin them to 4-7 (taskset), where they made rl_deploy's 1 kHz cycle on 4-5 run late; inside a
// cgroup cpuset of 6-7 that taskset can only narrow them
const aosVendorCpuset = vendorFiles(
    "aos/vendor-cpuset",
    "AOS",
    `AOS: the vendor's lio_perception, rsdriver, yesense and height_map_nav on cores 6-7 only (a cgroup cpuset, ${VENDOR_FIXES}/in_cpuset.sh, in their drop-ins), off rl_deploy's real-time cores 4-5; from their next start`,
    CPUSET_FILES,
)

const HIDE_TAILSCALE_FILES = () => [
    binaryFile(`${VENDOR_FIXES}/hide_tailscale.so`, "aos/vendor_fixes/hide_tailscale.so", 0o755),
    file(
        "/etc/systemd/system/ctrlmcu.service.d/hide-tailscale.conf",
        "aos/vendor_fixes/ctrlmcu-hide-tailscale.conf",
        0o644,
    ),
]
// ctrlmcu_node exits at start if any non-lo IPv4 address ends in .104 / .106, and AOS's tailscale0 can (100.x.y.106)
const aosCtrlmcuHideTailscale = vendorFiles(
    "aos/ctrlmcu-hide-tailscale",
    "AOS",
    `AOS: ctrlmcu (fans, LEDs, ext power) starts with Tailscale up (an LD_PRELOAD, ${VENDOR_FIXES}/hide_tailscale.so, hides tailscale0 from its .104/.106 IP guard); from its next start`,
    HIDE_TAILSCALE_FILES,
)

const CTRLMCU_FRAMES_FILES = () => [
    file("/etc/systemd/system/ctrlmcu.service.d/open-print.conf", "aos/vendor_fixes/ctrlmcu-open-print.conf", 0o644),
    file("/etc/logrotate.d/ctrlmcu-frames", "aos/vendor_fixes/logrotate-ctrlmcu-frames", 0o644),
    file("/etc/cron.hourly/ctrlmcu-frames", "aos/vendor_fixes/cron-hourly-ctrlmcu-frames", 0o755),
]
/** a debug aid, opt-in (not in setup): `m20tool setup-step aos/ctrlmcu-frames [--revert]` */
const aosCtrlmcuFrames = vendorFiles(
    "aos/ctrlmcu-frames",
    "AOS",
    "AOS (debug): ctrlmcu in its open-print mode, every MCU frame and reply in /var/opt/robot/data/ctrlmcu_frames/ctrlmcu.log (logrotate, 20 MB x 5, checked hourly); from its next start, the revert keeps the log",
    CTRLMCU_FRAMES_FILES,
)

/** what a unit was before setup turned it off, one file each, for the revert */
const beforeFile = (unit: string) => `/home/user/.local/state/m20tool/before-setup-${unit}`
const unitEnabled = async (unit: string) => (await exec(["systemctl", "is-enabled", unit])).stdout

/**
 * A unit off for good: masked (`mask`) or disabled, and stopped. What it was before ("enabled active", ...) is saved
 * on the board the first time, and the revert puts back exactly that; one that was off before setup has none to undo.
 */
function unitOff(
    id: string,
    board: BoardName,
    unit: string,
    title: string,
    how: "mask" | "disable",
    extra: { todos?: () => string[]; actions?: () => Action[] } = {},
): BoardStep {
    // not installed ("") counts as off: nothing to turn off
    const isOff = (enabled: string) => how === "mask" ? ["masked", ""].includes(enabled) : enabled !== "enabled"
    const needed = async () => !isOff(await unitEnabled(unit)) || (await active(unit))
    return {
        id,
        board,
        title,
        root: true,
        check: async () => {
            const enabledNow = await unitEnabled(unit)
            return {
                todos: [
                    ...(isOff(enabledNow) ? [] : [`${unit} is ${enabledNow}`]),
                    ...((await active(unit)) ? [`${unit} is running`] : []),
                    ...(extra.todos?.() ?? []),
                ],
                data: { live: await liveAnswers({ unitOff: needed }) },
            }
        },
        actions: (p) => [
            {
                kind: "do",
                text: `save what ${unit} is now (systemctl is-enabled / is-active) in ${
                    beforeFile(unit)
                }, for the revert (once, and only if it isn't off already)`,
                run: async () => {
                    if (!exists(beforeFile(unit)) && (await needed())) {
                        const state = `${await unitEnabled(unit)} ${(await active(unit)) ? "active" : "inactive"}\n`
                        put(beforeFile(unit), state, 0o644, "user")
                    }
                },
            },
            ...(extra.actions?.() ?? []),
            onlyIf(p, "unitOff", needed, `${unit} is already ${how === "mask" ? "masked" : "disabled"} and stopped`, [
                sys("systemctl", how, "--now", unit),
            ]),
        ],
        revert: {
            check: () => {
                const saved = readText(beforeFile(unit))?.trim()
                return Promise.resolve(saved ? [`${unit} was "${saved}" before setup turned it off`] : [])
            },
            actions: () => [{
                kind: "do",
                text: `${how === "mask" ? `systemctl unmask ${unit}, then ` : ""}systemctl enable / start ${unit} as ${
                    beforeFile(unit)
                } says it was, then remove that file`,
                run: async () => {
                    const [enabledBefore, activeBefore] = (readText(beforeFile(unit)) ?? "").trim().split(" ")
                    if (!enabledBefore) {
                        return
                    }
                    await perform([
                        ...(how === "mask" ? [sys("systemctl", "unmask", unit)] : []),
                        ...(enabledBefore === "enabled" ? [sys("systemctl", "enable", unit)] : []),
                        ...(activeBefore === "active" ? [sys("systemctl", "start", unit)] : []),
                    ], (line) => console.error(line))
                    Deno.removeSync(at(beforeFile(unit)))
                },
            }],
        },
    }
}

// dimos's deploy/setup.sh masked it: NOS's rsdriver drives the lidar; this one on GOS only competed for it
const RSDRIVER_LEFTOVERS = [
    "/etc/systemd/system/rsdriver.service.d/10-dimos-shm-permissions.conf",
    "/usr/local/libexec/dimos-m20-rsdriver-shm-permissions",
    "/etc/systemd/system/dimos-m20-fastdds-permissions.path",
    "/etc/systemd/system/dimos-m20-fastdds-permissions.service",
]
const gosRsdriver = unitOff(
    "gos/rsdriver",
    "GOS",
    "rsdriver.service",
    "GOS: the vendor's lidar driver on GOS (rsdriver.service) masked and stopped (NOS's drives the lidar), and an older dimos setup's shm-permission units removed",
    "mask",
    {
        todos: () => stillThere(...RSDRIVER_LEFTOVERS),
        actions: () => [
            {
                kind: "do",
                text: "systemctl disable --now dimos-m20-fastdds-permissions.path / .service (those that are there)",
                run: async () => {
                    for (const unit of RSDRIVER_LEFTOVERS.filter((path) => /\.(path|service)$/.test(path))) {
                        if (exists(unit)) {
                            await exec(["systemctl", "disable", "--now", unit.split("/").pop()!])
                        }
                    }
                },
            },
            unput(...RSDRIVER_LEFTOVERS),
            daemonReload(),
        ],
    },
)

// the cameras run under the dimos Hosts with `dimos run m20` now; this unit holds /dev/video0 and /dev/video2
const aosOldCamera = unitOff(
    "aos/old-camera",
    "AOS",
    "m20-camera.service",
    "AOS: the old standalone camera relay (m20-camera.service) disabled and stopped: it holds the cameras, which `dimos run m20` runs under its Hosts now (its files stay, for the revert)",
    "disable",
)

const MEDIA_RULES = () => [
    file("/etc/udev/rules.d/99-dimos-rockchip-media.rules", "aos/99-dimos-rockchip-media.rules", 0o644),
]
/** a group's gid and members, from /etc/group */
function group(name: string): { gid: number; members: string[] } | null {
    const line = (readText("/etc/group") ?? "").split("\n").find((l) => l.startsWith(`${name}:`))
    const [, , gid, members] = line?.split(":") ?? []
    return line ? { gid: Number(gid), members: (members ?? "").split(",").filter(Boolean) } : null
}
/** the encoder, RGA and DMA heap devices there are */
function mediaDevices(): string[] {
    let heaps: string[] = []
    try {
        heaps = [...Deno.readDirSync(at("/dev/dma_heap"))].map((entry) => `/dev/dma_heap/${entry.name}`).sort()
    } catch {
        // no DMA heaps
    }
    return ["/dev/mpp_service", "/dev/rga", ...heaps].filter(exists)
}
/** the devices not yet video-group 0660 */
function closedMediaDevices(): string[] {
    const gid = group("video")?.gid
    return mediaDevices().filter((path) => {
        const info = Deno.statSync(at(path))
        return info.gid !== gid || (info.mode! & 0o777) !== 0o660
    })
}
const MEDIA_LIVE = {
    joinVideo: () => Promise.resolve(!group("video")?.members.includes("user")),
    retrigger: () => Promise.resolve(closedMediaDevices().length > 0),
}
/** udev re-applies its rules to the media devices (no shell, so the dma_heap glob is listed here) */
const retriggerMedia = (onlyIfRuleChanged = false): Action => ({
    kind: "do",
    text:
        `udevadm trigger --action=change /dev/mpp_service /dev/rga /dev/dma_heap/* (those that are there); udevadm settle${
            onlyIfRuleChanged ? " (only if the rule was removed)" : ""
        }`,
    run: async () => {
        const devices = mediaDevices()
        if (devices.length && (!onlyIfRuleChanged || changedPaths.some((path) => path.startsWith("/etc/udev/")))) {
            const trigger = sys("udevadm", "trigger", "--action=change", ...devices)
            await perform([trigger, sys("udevadm", "settle")], (line) => console.error(line))
        }
    },
})
// dimos's RockchipH264Cameras runs as user, and these devices are root-only 0600 by default
const aosRockchipMedia: BoardStep = {
    id: "aos/rockchip-media",
    board: "AOS",
    title:
        "AOS: the hardware encoder, RGA and DMA heaps (/dev/mpp_service, /dev/rga, /dev/dma_heap/*) open to the video group, and user in it, for dimos's camera module",
    root: true,
    check: async () => ({
        todos: [
            ...filesDiffer(MEDIA_RULES()),
            ...(group("video")?.members.includes("user") ? [] : ["user not in the video group"]),
            ...closedMediaDevices().map((path) => `${path} not video-group 0660`),
        ],
        data: { live: await liveAnswers(MEDIA_LIVE) },
    }),
    actions: (p) => [
        ...putAll(MEDIA_RULES()),
        { kind: "exec", argv: ["udevadm", "control", "--reload"], ifChanged: /^\/etc\/udev\// },
        onlyIf(p, "joinVideo", MEDIA_LIVE.joinVideo, "user is already in it", [
            sys("usermod", "-aG", "video", "user"),
        ]),
        onlyIf(p, "retrigger", MEDIA_LIVE.retrigger, "they're already video-group 0660", [retriggerMedia()]),
    ],
    revert: {
        check: () => Promise.resolve(MEDIA_RULES().filter((f) => exists(f.path)).map((f) => `${f.path} is there`)),
        // user stays in the video group (the vendor's own groups are unknown here)
        actions: () => [
            unput(...MEDIA_RULES().map((f) => f.path)),
            { kind: "exec", argv: ["udevadm", "control", "--reload"], ifChanged: /^\/etc\/udev\// },
            retriggerMedia(true),
        ],
    },
}

const HOST_UNITS = ["dimos-host", "dimos-host-router"]
/** drop-ins for Host units from the old install_dimos_host.sh template (the dimos-host steps' units have the lines) */
const HOST_REALTIME_FILES = () =>
    HOST_UNITS.filter((unit) =>
        !/^LimitRTPRIO=/m.test(readText(`/etc/systemd/system/${unit}.service`) ?? "LimitRTPRIO=")
    )
        .map((unit) =>
            file(`/etc/systemd/system/${unit}.service.d/realtime.conf`, "both/dimos-host-realtime.conf", 0o644)
        )
const inDialout = () => Promise.resolve(!group("dialout")?.members.includes("user"))
// for boards installed with the pre-950c71b8b8 template: the controller needs SCHED_FIFO, the camera the video group
function hostRealtime(board: BoardName): BoardStep {
    const aos = board === "AOS"
    return {
        id: `${board.toLowerCase()}/dimos-host-realtime`,
        board,
        title:
            `${board}: the dimos Host units (dimos-host, dimos-host-router) may run SCHED_FIFO (CAP_SYS_NICE, LimitRTPRIO=99) with the dialout and video groups (a realtime.conf drop-in${
                aos ? "; user in dialout" : ""
            }); the next Host restart picks it up, nothing restarted here`,
        root: true,
        check: async () => ({
            todos: [
                ...filesDiffer(HOST_REALTIME_FILES()),
                ...(aos && (await inDialout()) ? ["user not in the dialout group"] : []),
            ],
            data: { live: aos ? await liveAnswers({ joinDialout: inDialout }) : {} },
        }),
        actions: (p) => [
            ...putAll(HOST_REALTIME_FILES()),
            daemonReload(),
            ...(aos
                ? [onlyIf(p, "joinDialout", inDialout, "user is already in it", [
                    sys("usermod", "-aG", "dialout", "user"),
                ])]
                : []),
            {
                kind: "do",
                text: "nothing restarted: the next dimos Host restart picks the drop-ins up",
                run: () => console.error("dimos-host-realtime: the next dimos Host restart picks it up"),
            },
        ],
        revert: {
            check: () =>
                Promise.resolve(
                    HOST_UNITS.map((unit) => `/etc/systemd/system/${unit}.service.d/realtime.conf`).filter(exists)
                        .map((path) => `${path} is there`),
                ),
            // user stays in dialout (the vendor's own groups are unknown here)
            actions: () => [
                unput(...HOST_UNITS.map((unit) => `/etc/systemd/system/${unit}.service.d/realtime.conf`)),
                daemonReload(),
            ],
        },
    }
}

// ---------------------------------------------------------------------------------------------------- dimos Hosts

const checkoutOf = (p: Params) => p.dimosCheckout ?? DIMOS_CHECKOUT
const git = (dir: string, ...args: string[]) => exec(["git", "-C", at(dir), ...args])
/** runs a command, throwing with its output unless it exits 0 */
async function must(argv: string[], stdin?: string) {
    const r = await exec(argv, stdin)
    if (r.code !== 0) {
        throw new Error(`${argv.slice(0, 4).join(" ")}: exit ${r.code}: ${r.stderr || r.stdout}`)
    }
    return r.stdout
}
const sha256Text = async (text: string) =>
    [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))]
        .map((b) => b.toString(16).padStart(2, "0")).join("")
/** a checkout's revision as dimos's code_revision() makes it: the commit, plus a digest of the uncommitted diff */
async function revisionOf(dir: string): Promise<string> {
    const commit = await git(dir, "rev-parse", "HEAD")
    if (commit.code !== 0) {
        return ""
    }
    const diff = (await git(dir, "diff", "HEAD", "--full-index", "--no-ext-diff", "--no-color")).stdout
    return diff ? `${commit.stdout}+${(await sha256Text(diff)).slice(0, 8)}` : commit.stdout
}
const LFS_POINTER = "version https://git-lfs.github.com/spec/v1"
/** the files under a checkout's M20 assets that are git-lfs pointers (paths relative to the checkout) */
function lfsPointers(dir: string): string[] {
    const found: string[] = []
    const walk = (relative: string) => {
        let entries: Deno.DirEntry[] = []
        try {
            entries = [...Deno.readDirSync(at(`${dir}/${relative}`))]
        } catch {
            return
        }
        for (const entry of entries) {
            const path = `${relative}/${entry.name}`
            if (entry.isDirectory) {
                walk(path)
            } else if (entry.isFile && (readText(`${dir}/${path}`) ?? "").startsWith(LFS_POINTER)) {
                found.push(path)
            }
        }
    }
    walk(M20_ASSETS)
    return found.sort()
}
/** where a venv's eclipse-zenoh came from (its dist-info's direct_url.json url), "" for the index or none */
/** eclipse-zenoh in a venv: its version, and its source when it didn't come from the package index (a local wheel) */
function zenohInstalled(venv: string): { version: string; url: string } | null {
    try {
        for (const lib of Deno.readDirSync(at(`${venv}/lib`))) {
            const site = `${venv}/lib/${lib.name}/site-packages`
            for (const entry of Deno.readDirSync(at(site))) {
                const match = entry.name.match(/^eclipse_zenoh-(.*)\.dist-info$/)
                if (match) {
                    const url = JSON.parse(readText(`${site}/${entry.name}/direct_url.json`) ?? "{}").url ?? ""
                    return { version: match[1], url }
                }
            }
        }
    } catch {
        // no venv
    }
    return null
}
/** the eclipse-zenoh version the checkout's uv.lock pins */
const lockedZenoh = (checkout: string) =>
    (readText(`${checkout}/uv.lock`) ?? "").match(/\[\[package\]\]\nname = "eclipse-zenoh"\nversion = "([^"]+)"/)
        ?.[1] ?? ""
/** a venv whose eclipse-zenoh isn't the locked one from the package index (an older setup's patched wheel) */
function offLockZenoh(venv: string, checkout: string): boolean {
    const installed = zenohInstalled(venv)
    const locked = lockedZenoh(checkout)
    return !!installed && !!locked && (installed.url !== "" || installed.version !== locked)
}
const stockZenoh = (venv: string, checkout: string) =>
    must([
        at(UV),
        "pip",
        "install",
        "--reinstall",
        "--no-deps",
        "--python",
        at(`${venv}/bin/python`),
        `eclipse-zenoh==${lockedZenoh(checkout)}`,
    ])

const STAGE_LIVE = (p: Params) => ({
    lfsPull: () => Promise.resolve(lfsPointers(checkoutOf(p)).length > 0),
    zenohCheckout: () => Promise.resolve(offLockZenoh(`${checkoutOf(p)}/.venv`, checkoutOf(p))),
    stage: async () => {
        const staged = await revisionOf(HOST_DEST)
        return !exists(`${HOST_DEST}/.venv/bin/dimos`) || staged !== (await revisionOf(checkoutOf(p))) ||
            readText(STAGED_REVISION) !== staged
    },
    zenohStaged: () => Promise.resolve(offLockZenoh(`${HOST_DEST}/.venv`, HOST_DEST)),
    lfsCopy: () => Promise.resolve(lfsPointers(HOST_DEST).length > 0),
})

/** native build outputs (nix's result, result-*, cargo's target), as rsync patterns: never staged or synced. Each
 * board keeps its own (they're deployed to each board, never built there); a GOS copy of them would go stale. */
export const NATIVE_OUTPUTS = [
    "/result",
    "/result-*",
    "/target/",
    "/dimos/**/result",
    "/dimos/**/result-*",
    "/dimos/**/target/",
]

/** native build outputs in HOST_DEST (an older stage or a hand copy left them; git never puts them there) */
async function nativeOutputs(): Promise<string[]> {
    const found = await exec([
        "find",
        at(HOST_DEST),
        "-path",
        at(`${HOST_DEST}/.venv`),
        "-prune",
        "-o",
        "(",
        "-name",
        "result",
        "-o",
        "-name",
        "result-*",
        "-o",
        "(",
        "-name",
        "target",
        "-type",
        "d",
        ")",
        ")",
        "-prune",
        "-print",
    ])
    return found.stdout.split("\n").filter(Boolean)
}

/** a venv's Python as `major.minor` from its pyvenv.cfg (uv writes version_info, venv writes version), or null */
export function venvPython(cfg: string | null): string | null {
    const line = (cfg ?? "").split("\n").find((l) => /^\s*(version_info|version)\s*=/.test(l))
    return line?.split("=")[1].trim().match(/^(\d+\.\d+)/)?.[1] ?? null
}

/** the boards' copy of the checkout at HOST_DEST (uncommitted changes included), its venv built once on GOS */
async function stageHost(p: Params) {
    const src = checkoutOf(p)
    try {
        Deno.mkdirSync(at(HOST_DEST), { recursive: true })
    } catch {
        await must(["sudo", "-n", "install", "-d", "-o", "user", "-g", "user", HOST_DEST])
    }
    if (!exists(`${HOST_DEST}/.git`)) {
        await must(["git", "init", "-q", at(HOST_DEST)])
    }
    // revisions hashed without --full-index carry short blob ids, so short ids match the root's length
    await must([
        "git",
        "-C",
        at(HOST_DEST),
        "config",
        "core.abbrev",
        String((await must(["git", "-C", at(src), "rev-parse", "--short", "HEAD"])).length),
    ])
    // the meshes copied in last time go back to being plain pointers for the checkout
    const skipped = (await git(HOST_DEST, "ls-files", "-v")).stdout.split("\n").filter((l) => l.startsWith("S "))
        .map((l) => l.slice(2))
    if (skipped.length) {
        await must(["git", "-C", at(HOST_DEST), "update-index", "--no-skip-worktree", ...skipped])
    }
    await must(["git", "-C", at(HOST_DEST), "-c", "core.hooksPath=/dev/null", "fetch", "-q", at(src), "HEAD"])
    await must([
        "env",
        "GIT_LFS_SKIP_SMUDGE=1",
        "git",
        "-C",
        at(HOST_DEST),
        "-c",
        "advice.detachedHead=false",
        "checkout",
        "-q",
        "--force",
        "--detach",
        "FETCH_HEAD",
    ])
    const patch = `${HOST_DEST}/.gos_uncommitted.patch`
    try {
        await must(["git", "-C", at(src), "diff", "HEAD", "--binary", `--output=${at(patch)}`])
        if (Deno.statSync(at(patch)).size > 0) {
            await must(["git", "-C", at(HOST_DEST), "apply", at(patch)])
        }
    } finally {
        if (exists(patch)) {
            Deno.removeSync(at(patch))
        }
    }
    // the base install is all `dimos host` and native-module launching need: no extras, no dev groups
    const cache = `${HOST_DEST}/.uv-cache`
    // the venv keeps its own Python: the checkout's .python-version can name one whose wheels need a newer glibc than the board's
    const python = venvPython(readText(`${HOST_DEST}/.venv/pyvenv.cfg`))
    try {
        await must([
            "env",
            `UV_CACHE_DIR=${at(cache)}`,
            "nice",
            "-n",
            "15",
            at(UV),
            "--directory",
            at(HOST_DEST),
            "sync",
            "--frozen",
            "--no-dev",
            "--no-default-groups",
            "--link-mode=copy",
            ...(python ? ["--python", python] : []),
        ])
    } finally {
        if (exists(cache)) {
            Deno.removeSync(at(cache), { recursive: true })
        }
    }
}

/** real meshes over the staged pointers, skip-worktree so git-lfs-less boards still see the checkout's revision */
async function copyMeshes(p: Params) {
    const copied = lfsPointers(HOST_DEST).filter((path) =>
        !lfsPointers(checkoutOf(p)).includes(path) &&
        exists(`${checkoutOf(p)}/${path}`)
    )
    for (const path of copied) {
        Deno.copyFileSync(at(`${checkoutOf(p)}/${path}`), at(`${HOST_DEST}/${path}`))
    }
    if (copied.length) {
        await must(["git", "-C", at(HOST_DEST), "update-index", "--skip-worktree", ...copied])
    }
}

const gosDimosHostStage: BoardStep = {
    id: "gos/dimos-host-stage",
    board: "GOS",
    title:
        `GOS: the dimos checkout staged for the boards at ${HOST_DEST} (uncommitted changes too, its base venv built here), the M20 meshes pulled from git-lfs, the locked eclipse-zenoh in both venvs (no patched wheel)`,
    root: false,
    check: async (p) => {
        const src = checkoutOf(p)
        const missing = !exists(`${src}/.git`)
            ? `no dimos checkout at ${src} (clone dimos there, or pass --dimos-checkout)`
            : !exists(UV)
            ? `no uv at ${UV} (dimos's install puts it there)`
            : ""
        if (missing) {
            return { todos: [missing], data: { missing } }
        }
        const live = await liveAnswers(STAGE_LIVE(p))
        return {
            todos: [
                ...(live.lfsPull ? [`${lfsPointers(src).length} M20 assets in ${src} are git-lfs pointers`] : []),
                ...(live.zenohCheckout ? [`eclipse-zenoh in ${src}/.venv isn't uv.lock's from the package index`] : []),
                ...(live.stage ? [`${HOST_DEST} isn't staged at ${src}'s revision`] : []),
                ...(live.zenohStaged && !live.stage
                    ? [`eclipse-zenoh in ${HOST_DEST}/.venv isn't uv.lock's from the package index`]
                    : []),
                ...(live.lfsCopy && !live.stage
                    ? [`${lfsPointers(HOST_DEST).length} M20 assets in ${HOST_DEST} are git-lfs pointers`]
                    : []),
                ...((await nativeOutputs()).length
                    ? [`${HOST_DEST} has native build outputs (stale binaries the sync would spread)`]
                    : []),
            ],
            data: { live },
        }
    },
    actions: (p) => {
        const src = checkoutOf(p)
        const live = STAGE_LIVE(p)
        return [
            onlyIf(p, "lfsPull", live.lfsPull, "the M20 assets are real files", [{
                kind: "do",
                text: `git -C ${src} lfs pull --include=${M20_ASSETS}/**`,
                run: async () => {
                    await must(["git", "-C", at(src), "lfs", "pull", `--include=${M20_ASSETS}/**`])
                },
            }]),
            // dimos turns zenoh's shared memory off (zenoh_shm=False), so an older setup's patched wheel goes back to the lock's
            onlyIf(p, "zenohCheckout", live.zenohCheckout, `${src}/.venv has uv.lock's`, [{
                kind: "do",
                text:
                    `${UV} pip install --reinstall --no-deps --python ${src}/.venv/bin/python eclipse-zenoh==<uv.lock's>`,
                run: async () => {
                    await stockZenoh(`${src}/.venv`, src)
                },
            }]),
            {
                kind: "do",
                text:
                    `(only if not staged at the checkout's revision) ${HOST_DEST} owned by user (sudo -n install -d if need be); git init there; git fetch ${src} HEAD; GIT_LFS_SKIP_SMUDGE=1 git checkout --force --detach FETCH_HEAD; git apply ${src}'s uncommitted diff; UV_CACHE_DIR=${HOST_DEST}/.uv-cache nice -n 15 ${UV} sync --frozen --no-dev --no-default-groups --link-mode=copy --python <the staged venv's own Python, from its pyvenv.cfg>; the cache removed`,
                run: async () => {
                    if (await live.stage()) {
                        await stageHost(p)
                    }
                },
            },
            {
                kind: "do",
                text:
                    `remove native build outputs from ${HOST_DEST} (result, result-*, target: each board keeps its own binaries)`,
                run: async () => {
                    for (const path of await nativeOutputs()) {
                        Deno.removeSync(path, { recursive: true })
                    }
                },
            },
            {
                kind: "do",
                text:
                    `(only if it isn't uv.lock's) ${UV} pip install --reinstall --no-deps --python ${HOST_DEST}/.venv/bin/python eclipse-zenoh==<uv.lock's>`,
                run: async () => {
                    if (await live.zenohStaged()) {
                        await stockZenoh(`${HOST_DEST}/.venv`, HOST_DEST)
                    }
                },
            },
            {
                kind: "do",
                text:
                    `copy ${src}'s real M20 assets over ${HOST_DEST}'s git-lfs pointers (the boards have no git-lfs), then git update-index --skip-worktree on them so the boards' revision stays the checkout's`,
                run: () => copyMeshes(p),
            },
            {
                kind: "do",
                text:
                    `write ${HOST_DEST}'s revision to ${STAGED_REVISION} (if it changed): the boards restart their Host when it does`,
                run: async () => {
                    const revision = await revisionOf(HOST_DEST)
                    if (readText(STAGED_REVISION) !== revision) {
                        Deno.writeTextFileSync(at(STAGED_REVISION), revision)
                    }
                },
            },
        ]
    },
}

/** Check only, for setup's guard: what says a dimos run is up (the switch scripts' tests: `dimos status` in the checkout
 * shows a Run ID; the M20 controller runs here or on AOS). Setup won't stage, sync or restart a Host under a live run. */
const gosDimosRun: BoardStep = {
    id: "gos/dimos-run",
    board: "GOS",
    title: "GOS: no dimos run is up (staging, syncing or restarting a Host under one would kill it)",
    root: false,
    check: async (p) => {
        const dimos = `${checkoutOf(p)}/.venv/bin/dimos`
        const status = exists(dimos) ? (await exec([dimos, "status"])).stdout : ""
        const aos = await sshTo(AOS_IP, "pgrep -x m20_controller_")
        return {
            todos: [
                ...(/Run ID/.test(status)
                    ? [
                        (await active(M20_RUN))
                            ? `${M20_RUN} keeps m20 up (sudo systemctl stop ${M20_RUN}; start it again after)`
                            : "dimos status shows a run",
                    ]
                    : []),
                ...((await exec(["pgrep", "-x", "m20_controller_"])).code === 0
                    ? ["m20_controller_module runs on GOS"]
                    : []),
                ...(aos.code === 0 && aos.stdout ? ["m20_controller_module runs on AOS"] : []),
            ],
        }
    },
    actions: () => [],
}

// GOS rsyncs to the boards as user, with its own key (setup puts it on AOS and NOS first: gos/user-key, aos/trust-gos)
const SYNC_BOARDS: [string, string][] = [["AOS", AOS_IP], ["NOS", NOS_IP]]
const SSH_OPTIONS = [
    "-o",
    "BatchMode=yes",
    // every M20 has these addresses, so their host keys aren't pinned
    "-o",
    "StrictHostKeyChecking=no",
    "-o",
    "UserKnownHostsFile=/dev/null",
    "-o",
    "LogLevel=ERROR",
]
/** the three copies to a board: uv, uv's Pythons (the venv's interpreter), the staged checkout + venv */
const syncs = (ip: string): string[][] => [
    [at(UV), `user@${ip}:.local/bin/uv`],
    [`${at(UV_PYTHON)}/`, `user@${ip}:.local/share/uv/python/`],
    [
        "--delete",
        "--exclude",
        "/logs",
        "--exclude",
        "/.env",
        // each board's own native binaries: neither copied over nor deleted there
        ...NATIVE_OUTPUTS.flatMap((pattern) => ["--exclude", pattern]),
        `${at(HOST_DEST)}/`,
        `user@${ip}:${HOST_DEST}/`,
    ],
]
/** those whose source is on GOS (uv may use a system Python: no uv Pythons) */
const presentSyncs = (ip: string) => syncs(ip).filter((args) => exists(args.at(-2)!))
const rsync = (args: string[], dryRun = false) =>
    exec([
        "nice",
        "rsync",
        "-a",
        ...(dryRun ? ["--dry-run", "--itemize-changes"] : []),
        "-e",
        `ssh ${SSH_OPTIONS.join(" ")}`,
        ...args,
    ])
/** the board password the laptop sent (--board-password), else the default */
const boardPasswordOf = (p: Params) => p.boardPassword ?? BOARD_PASSWORD
const sshTo = (ip: string, command: string, stdin?: string) =>
    exec(["ssh", ...SSH_OPTIONS, `user@${ip}`, command], stdin)

const gosUserKey: BoardStep = {
    id: "gos/user-key",
    board: "GOS",
    title:
        "GOS: its own ssh key (~/.ssh/id_ed25519), which AOS and NOS trust so GOS can copy the dimos Hosts' files there",
    root: false,
    check: () => {
        const key = readText("/home/user/.ssh/id_ed25519.pub")?.trim()
        return Promise.resolve({ todos: key ? [] : ["GOS's user has no ssh key"], data: { gosKey: key } })
    },
    actions: () => [{
        kind: "do",
        text: "ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519 (only if there's no key)",
        run: async () => {
            if (!exists("/home/user/.ssh/id_ed25519")) {
                Deno.mkdirSync(at("/home/user/.ssh"), { recursive: true, mode: 0o700 })
                await must(["ssh-keygen", "-q", "-t", "ed25519", "-N", "", "-f", at("/home/user/.ssh/id_ed25519")])
            }
        },
    }],
}

const gosDimosHostSync: BoardStep = {
    id: "gos/dimos-host-sync",
    board: "GOS",
    title: `GOS: its staged ${HOST_DEST}, uv and uv's Pythons rsynced to AOS and NOS (the same paths there)`,
    root: false,
    check: async () => {
        if (!exists(STAGED_REVISION)) {
            const missing = `nothing staged at ${HOST_DEST} yet (gos/dimos-host-stage)`
            return { todos: [missing], data: { missing } }
        }
        const todos: string[] = []
        for (const [name, ip] of SYNC_BOARDS) {
            if ((await sshTo(ip, "true")).code !== 0) {
                todos.push(`GOS can't ssh to ${name} (${ip}) with its own key`)
                continue
            }
            for (const args of presentSyncs(ip)) {
                const r = await rsync(args, true)
                const changes = r.stdout.split("\n").filter(Boolean).length
                if (r.code !== 0 || changes) {
                    todos.push(
                        `${name}: ${args.at(-1)} ${
                            r.code ? `can't be compared (rsync exit ${r.code})` : `differs (${changes} changes)`
                        }`,
                    )
                }
            }
        }
        return { todos }
    },
    actions: (p) =>
        SYNC_BOARDS.flatMap(([name, ip]) => [
            {
                kind: "do" as const,
                text:
                    `ssh ${name} (${ip}): sudo -S install -d -o user -g user ${HOST_DEST} (the board password on stdin), mkdir -p ~/.local/bin ~/.local/share/uv/python`,
                run: async () => {
                    const r = await sshTo(
                        ip,
                        `sudo -S -p '' install -d -o user -g user ${HOST_DEST} && mkdir -p .local/bin .local/share/uv/python`,
                        `${boardPasswordOf(p)}\n`,
                    )
                    if (r.code !== 0) {
                        throw new Error(`${name}: ${r.stderr || r.stdout || `ssh exit ${r.code}`}`)
                    }
                },
            },
            ...syncs(ip).map((args) => ({
                kind: "do" as const,
                text: `nice rsync -a ${args.join(" ")}${args.length === 2 ? " (if it's on GOS)" : ""}`,
                run: async () => {
                    if (!exists(args.at(-2)!)) {
                        return
                    }
                    const r = await rsync(args)
                    if (r.code !== 0) {
                        throw new Error(`rsync to ${name}: exit ${r.code}: ${r.stderr}`)
                    }
                },
            })),
        ]),
}

/** `<unit>.d/*.conf` drop-ins of these units that m20tool didn't write (they override the unit: a hand-made CPUAffinity= put NOS's router on the Airy drivers' core) */
export function foreignDropins(units: string[]): string[] {
    return units.flatMap((unit) => {
        const dir = `${UNIT_DIR}/${unit}.d`
        try {
            return [...Deno.readDirSync(at(dir))].map((e) => e.name)
                .filter((name) => name.endsWith(".conf") && name !== HOST_OWN_DROPIN).sort()
                .map((name) => `${dir}/${name}`)
        } catch {
            return []
        }
    })
}

/** the board's dimos Host units (dimos_host.ts) installed and the Host running the staged revision */
function dimosHost(board: BoardName): BoardStep {
    const name = board === "GOS" ? "gos" : "aos"
    const unit = "dimos-host.service"
    const files = (p: Params) =>
        Object.entries(hostUnits(name, p)).map(([unitName, text]) => ({
            path: `${UNIT_DIR}/${unitName}`,
            content: text,
            mode: 0o644,
        }))
    const units = (p: Params) => Object.keys(hostUnits(name, p))
    const home = (p: Params) => board === "GOS" ? checkoutOf(p) : HOST_DEST
    const staleRevision = () => Promise.resolve(readText(STARTED_REVISION) !== readText(STAGED_REVISION))
    const live = { enable: () => notEnabledNow(unit), stale: staleRevision }
    return {
        id: `${name}/dimos-host`,
        board,
        title: `${board}: its dimos Host (${unit}: zenoh router + fragment supervisor, run from ${
            board === "GOS" ? "the checkout" : HOST_DEST
        }), restarted when its unit or the staged revision changed`,
        root: true,
        check: async (p) => {
            if (!exists(`${home(p)}/.venv/bin/dimos`) || !exists(STAGED_REVISION)) {
                const missing = `no staged dimos at ${home(p)} yet (gos/dimos-host-stage${
                    board === "AOS" ? ", gos/dimos-host-sync" : ""
                })`
                return { todos: [missing], data: { missing } }
            }
            return {
                todos: [
                    ...filesDiffer(files(p)),
                    ...foreignDropins(units(p)).map((path) =>
                        `${path}: a drop-in m20tool didn't write (removed on apply)`
                    ),
                    ...(await notEnabled(unit)),
                    ...((await active(unit)) ? [] : [`${unit} not running`]),
                    ...((await staleRevision()) ? [`${unit} started before the staged revision`] : []),
                ],
                data: { live: await liveAnswers(live) },
            }
        },
        actions: (p) => [
            ...putAll(files(p)),
            {
                kind: "do",
                text: `remove the drop-ins in ${
                    units(p).map((u) => `${UNIT_DIR}/${u}.d/`).join(", ")
                } that m20tool didn't write (all but ${HOST_OWN_DROPIN}; the check lists them)`,
                run: () => {
                    const found = foreignDropins(units(p))
                    removeFiles(found)
                    for (const path of found) {
                        console.error(`dimos-host: removed ${path}`)
                    }
                },
            },
            daemonReload(),
            onlyIf(p, "enable", live.enable, "it's already enabled", [sys("systemctl", "enable", unit)]),
            {
                kind: "do",
                text:
                    `systemctl restart ${unit} only if its unit changed above, it isn't running, or it started before the staged revision (a Host reads its revision once, at start); then note that revision in ${STARTED_REVISION}`,
                run: async () => {
                    if (
                        changedPaths.some((path) => path.startsWith(`${UNIT_DIR}/dimos-host`)) ||
                        !(await active(unit)) ||
                        (await staleRevision())
                    ) {
                        await must(["systemctl", "restart", unit])
                    }
                    if (await staleRevision()) {
                        // no backup: it changes with every new revision
                        const dir = STARTED_REVISION.replace(/\/[^/]*$/, "")
                        Deno.mkdirSync(at(dir), { recursive: true })
                        Deno.writeTextFileSync(at(STARTED_REVISION), readText(STAGED_REVISION) ?? "")
                        const owner = Deno.statSync(at("/home/user"))
                        Deno.chownSync(at(STARTED_REVISION), owner.uid!, owner.gid!)
                    }
                },
            },
        ],
        revert: {
            check: (p) => Promise.resolve(files(p).filter((f) => exists(f.path)).map((f) => `${f.path} is there`)),
            // the staged files stay
            actions: (p) => [
                {
                    kind: "do",
                    text: `systemctl disable --now ${unit} (if installed)`,
                    run: async () => {
                        if (exists(`${UNIT_DIR}/${unit}`)) {
                            await must(["systemctl", "disable", "--now", unit])
                        }
                    },
                },
                unput(...files(p).map((f) => f.path), STARTED_REVISION),
                daemonReload(),
            ],
        },
    }
}

// ---------------------------------------------------------------------------------------------------- walking policies

/** the models in policies.zip, as the files they go to */
const policyFiles = (): FileSpec[] =>
    policies().map((policy) => ({ path: `${POLICY_DIR}/${policy.file}`, content: policy.bytes, mode: 0o644 }))

const aosWalkingPolicies: BoardStep = {
    id: "aos/walking-policies",
    board: "AOS",
    title:
        `AOS: the M20 walking policies (15 ONNX models, board_files/${POLICIES_ZIP}) unpacked into ${POLICY_DIR}, where dimos's M20 controller (--m20controller.policy-dir) loads them`,
    root: true,
    check: () => Promise.resolve({ todos: filesDiffer(policyFiles()) }),
    actions: () => [{
        kind: "do",
        text:
            `unpack each model in ${POLICIES_ZIP} as ${POLICY_DIR}/<name>.onnx (0644; only those missing or different)`,
        run: () => policyFiles().forEach((f) => put(f.path, f.content, f.mode)),
    }],
    revert: {
        check: () => Promise.resolve(policyFiles().filter((f) => exists(f.path)).map((f) => `${f.path} is there`)),
        actions: () => [{
            kind: "do",
            text: `remove the ${POLICY_DIR}/<name>.onnx files of ${POLICIES_ZIP} (those that are there)`,
            run: () => removeFiles(policyFiles().map((f) => f.path)),
        }],
    },
}

// ---------------------------------------------------------------------------------------------------- m20's run args

/** where the old rust_on / vendor_on scripts lived (now m20tool boot_mode --now): moved aside as .bak */
const OLD_SWITCH = ["common.sh", "rust_on.sh", "vendor_on.sh", "config.sh"].map((name) =>
    `/home/user/.local/share/m20tool/switch/${name}`
)

/** where DimOS Desktop (a user service on GOS) looks for a networking manager before its own NetworkManager code */
export const NETWORKING_MANAGER = "/home/user/.dimos/networking/manager"
const networkingManagerFiles = (): FileSpec[] => [file(NETWORKING_MANAGER, "gos/networking-manager", 0o755)]

/** Desktop's config, where its `networking.fallback` note names the service that keeps a way back in */
const DESKTOP_CONFIG = "/home/user/.dimos/config.yaml"
export const FALLBACK_NOTE =
    "network-safety on AOS+GOS (m20tool); state: m20-network-safety status, GET http://10.21.31.104:8722/status"

/** config.yaml with `networking.fallback` set to `note` (null: removed), every other line as it was */
export function withFallbackNote(text: string, note: string | null): string {
    const lines = text.split("\n")
    const start = lines.findIndex((line) => /^networking:\s*$/.test(line))
    const value = note === null ? null : `  fallback: ${JSON.stringify(note)}`
    if (start < 0) {
        if (value === null) {
            return text
        }
        const body = text.length && !text.endsWith("\n") ? `${text}\n` : text
        return `${body}networking:\n${value}\n`
    }
    let end = start + 1
    while (end < lines.length && (/^\s/.test(lines[end]) || lines[end] === "")) {
        end++
    }
    const section = lines.slice(start + 1, end).filter((line) => !/^\s+fallback:/.test(line))
    if (value !== null) {
        section.unshift(value)
    }
    const kept = section.some((line) => line.trim() !== "")
    return [...lines.slice(0, start), ...(kept ? ["networking:", ...section] : section), ...lines.slice(end)].join("\n")
}

const fallbackNoted = () => (readText(DESKTOP_CONFIG) ?? "").includes(JSON.stringify(FALLBACK_NOTE))

const gosNetworkingManager: BoardStep = {
    id: "gos/networking-manager",
    board: "GOS",
    title:
        `GOS: DimOS Desktop's networking override at ${NETWORKING_MANAGER} (\`m20tool networking-manager\`: the phone app's Wi-Fi page asks network-safety for AOS's Wi-Fi and the dongle's driver for the dongle, plugged in or not), and config.yaml's networking.fallback naming network-safety`,
    root: false,
    check: () =>
        Promise.resolve({
            todos: [
                ...filesDiffer(networkingManagerFiles()),
                ...(fallbackNoted() ? [] : [`${DESKTOP_CONFIG}: networking.fallback doesn't name network-safety`]),
            ],
        }),
    actions: () => [
        ...putAll(networkingManagerFiles()),
        {
            kind: "do",
            text: `${DESKTOP_CONFIG}: networking.fallback = "${FALLBACK_NOTE}" (the rest of the file as it is)`,
            run: () => {
                if (!fallbackNoted()) {
                    Deno.mkdirSync(at("/home/user/.dimos"), { recursive: true })
                    put(DESKTOP_CONFIG, withFallbackNote(readText(DESKTOP_CONFIG) ?? "", FALLBACK_NOTE), 0o644, "user")
                }
            },
        },
    ],
    revert: {
        check: () =>
            Promise.resolve([
                ...(exists(NETWORKING_MANAGER) ? [`${NETWORKING_MANAGER} is there`] : []),
                ...(fallbackNoted() ? ["config.yaml's networking.fallback is there"] : []),
            ]),
        actions: () => [
            unput(NETWORKING_MANAGER),
            {
                kind: "do",
                text: `${DESKTOP_CONFIG}: remove networking.fallback (if it's this note)`,
                run: () => {
                    if (fallbackNoted()) {
                        put(DESKTOP_CONFIG, withFallbackNote(readText(DESKTOP_CONFIG) ?? "", null), 0o644, "user")
                    }
                },
            },
        ],
    },
}

const gosRunArgs: BoardStep = {
    id: "gos/m20-run-args",
    board: "GOS",
    title:
        `GOS: ${RUN_ARGS_FILE}, your extra \`dimos run m20\` args for m20tool launch_m20 / boot_mode rust (only if missing: it's yours), and the old rust_on / vendor_on scripts moved aside (.bak)`,
    root: false,
    check: () =>
        Promise.resolve({
            todos: [
                ...(exists(RUN_ARGS_FILE) ? [] : [`${RUN_ARGS_FILE} missing`]),
                ...OLD_SWITCH.filter(exists).map((path) => `${path} is there`),
            ],
        }),
    actions: () => [{
        kind: "do",
        text: `write ${RUN_ARGS_FILE} from board_files/gos/m20_run_args if it's missing; old switch scripts -> .bak`,
        run: () => {
            if (!exists(RUN_ARGS_FILE)) {
                put(RUN_ARGS_FILE, fileText("gos/m20_run_args"), 0o644)
            }
            for (const path of OLD_SWITCH.filter(exists)) {
                Deno.renameSync(at(path), at(`${path}.bak`))
            }
        },
    }],
    revert: {
        // your run args stay
        check: () => Promise.resolve([]),
        actions: () => [],
    },
}

const autostartEnabled = () => enabled("m20-autostart.service")
const gosM20Run: BoardStep = {
    id: "gos/m20-run",
    board: "GOS",
    title:
        `GOS: ${M20_RUN}, which keeps the m20 run up (m20tool m20_run; the dock charges only while it runs), in the old m20-autostart.service's place if the dog boots rust; m20tool boot_mode turns it on or off, nothing started here`,
    root: true,
    check: async () => ({
        todos: [
            ...(sameFile(M20_RUN_UNIT, M20_RUN_UNIT_TEXT) ? [] : [`${M20_RUN_UNIT} missing or different`]),
            ...((await autostartEnabled())
                ? ["m20-autostart.service (the old one-shot launch) boots in its place"]
                : []),
        ],
        data: { live: await liveAnswers({ replaceAutostart: autostartEnabled }) },
    }),
    actions: (p) => [
        { kind: "put", path: M20_RUN_UNIT, content: M20_RUN_UNIT_TEXT, mode: 0o644 },
        daemonReload(),
        onlyIf(p, "replaceAutostart", autostartEnabled, "the dog doesn't boot m20-autostart.service", [
            sys("systemctl", "disable", "m20-autostart.service"),
            removeAll(AUTOSTART_UNIT),
            sys("systemctl", "daemon-reload"),
            sys("systemctl", "enable", M20_RUN),
        ]),
    ],
    revert: {
        check: () => Promise.resolve(exists(M20_RUN_UNIT) ? [`${M20_RUN_UNIT} is there`] : []),
        actions: () => [
            sysMaybe("systemctl", "disable", "--now", M20_RUN),
            unput(M20_RUN_UNIT),
            daemonReload(),
        ],
    },
}

/** dimos's old chrony clock sync out of chrony.conf (chrony.ts); chrony restarted only if it runs and that changed */
function chrony(board: BoardName): BoardStep {
    const text = () => readText(CHRONY_CONF) ?? ""
    const restart = (p: Params, before: () => string) =>
        onlyIf(
            p,
            "chronyRestart",
            async () => effectiveLines(before()) !== effectiveLines(text()) && (await active("chrony.service")),
            "chrony isn't running, or the lines it reads didn't change",
            [sys("systemctl", "restart", "chrony.service")],
        )
    return {
        id: `${board.toLowerCase()}/chrony`,
        board,
        title:
            `${board}: dimos's old chrony clock sync out of ${CHRONY_CONF} (its dimos-m20-clock blocks removed, the stock pools it commented out back; the boards' clock is PTP)`,
        root: true,
        check: async () => ({
            todos: withoutDimosClock(text()) === text()
                ? []
                : [`${CHRONY_CONF} has a dimos-m20-clock block or #dimos-disabled lines`],
            data: {
                live: {
                    chronyRestart: effectiveLines(withoutDimosClock(text())) !== effectiveLines(text()) &&
                        (await active("chrony.service")),
                },
            },
        }),
        actions: (p) => {
            let before = ""
            return [
                {
                    kind: "do",
                    text:
                        `keep ${CHRONY_CONF} as ${CHRONY_ORIGINAL} (the first time), then drop its "# dimos-m20-clock[-master] BEGIN" ... "END" blocks and the "#dimos-disabled " in front of its pools`,
                    run: () => {
                        before = text()
                        const after = withoutDimosClock(before)
                        if (after !== before) {
                            if (!exists(CHRONY_ORIGINAL)) {
                                Deno.copyFileSync(at(CHRONY_CONF), at(CHRONY_ORIGINAL))
                            }
                            put(CHRONY_CONF, after, Deno.statSync(at(CHRONY_CONF)).mode! & 0o777)
                        }
                    },
                },
                restart(p, () => before),
            ]
        },
        revert: {
            check: () => Promise.resolve(exists(CHRONY_ORIGINAL) ? [`${CHRONY_ORIGINAL} is there to put back`] : []),
            actions: (p) => {
                let before = ""
                return [
                    {
                        kind: "do",
                        text: `put ${CHRONY_ORIGINAL} back as ${CHRONY_CONF}, then remove it`,
                        run: () => {
                            before = text()
                            if (exists(CHRONY_ORIGINAL)) {
                                put(
                                    CHRONY_CONF,
                                    readText(CHRONY_ORIGINAL)!,
                                    Deno.statSync(at(CHRONY_CONF)).mode! & 0o777,
                                )
                                Deno.removeSync(at(CHRONY_ORIGINAL))
                            }
                        },
                    },
                    restart(p, () => before),
                ]
            },
        },
    }
}

// ---------------------------------------------------------------------------------------------------- queries

const query = (id: string, board: BoardName, root: boolean, run: (p: Params) => Promise<CheckResult>): BoardStep => ({
    id,
    board,
    title: id,
    root,
    check: run,
    actions: () => [],
})

export const STEPS: BoardStep[] = [
    deno("GOS"),
    deno("AOS"),
    authorizedKey("gos/ssh-key", "GOS", "this computer's key on GOS", (p) => p.pubkey),
    authorizedKey("aos/ssh-key", "AOS", "this computer's key on AOS", (p) => p.pubkey),
    authorizedKey("gos/trust-aos", "GOS", "GOS trusts AOS's root key (AOS's clock asks GOS)", (p) => p.aosRootKey),
    authorizedKey(
        "aos/trust-gos",
        "AOS",
        "AOS trusts GOS's user key (GOS copies the dimos Hosts' files)",
        (p) => p.gosKey,
    ),
    docs("GOS"),
    docs("AOS"),
    usbEthernet,
    time("GOS"),
    time("AOS"),
    aosTimeStart,
    aosRoute,
    vendor,
    networkSafety,
    firewall,
    tailscale("GOS"),
    tailscale("AOS"),
    bands,
    gosAllCores,
    aosCameraCores,
    chrony("GOS"),
    chrony("AOS"),
    gosRsdriver,
    aosOldCamera,
    aosRockchipMedia,
    hostRealtime("GOS"),
    hostRealtime("AOS"),
    aosVendorCpuset,
    aosCtrlmcuHideTailscale,
    aosCtrlmcuFrames,
    gosDimosHostStage,
    gosUserKey,
    gosDimosHostSync,
    gosDimosRun,
    dimosHost("GOS"),
    dimosHost("AOS"),
    aosWalkingPolicies,
    gosRunArgs,
    gosM20Run,
    gosNetworkingManager,
    wifi,
    usbWifi,
    gosNetworkSafety,
    dropRoute,
    selfInstall("GOS"),
    selfInstall("AOS"),
    query("gos/online", "GOS", false, async () => ({ todos: (await online()) ? [] : ["GOS has no internet"] })),
    query(
        "aos/wifi-joined",
        "AOS",
        false,
        async (p) => ({ todos: (await wlanSsid()) === p.ssid ? [] : ["not joined yet"] }),
    ),
    query("aos/wlan-online", "AOS", false, async () => ({
        todos: (await exec(["ping", "-I", "wlan0", "-c1", "-W4", "1.1.1.1"])).code === 0
            ? []
            : ["no internet over wlan0"],
    })),
    query(
        "gos/tailscale-ip",
        "GOS",
        false,
        async () => ({ todos: [], data: (await exec(["tailscale", "ip", "-4"])).stdout.split("\n")[0] }),
    ),
    query(
        "aos/tailscale-ip",
        "AOS",
        false,
        async () => ({ todos: [], data: (await exec(["tailscale", "ip", "-4"])).stdout.split("\n")[0] }),
    ),
]

export const stepById = (id: string) => STEPS.find((s) => s.id === id)
