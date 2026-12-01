// The dimos Hosts on the M20 (what dimos's onboard/install_dimos_host.sh did, which these steps replace). GOS stages the
// checkout the blueprint root runs from at HOST_DEST (its venv built there once, so its absolute paths hold on every
// board), then rsyncs checkout + venv + uv + uv's Python to AOS and NOS (no internet needed there, NOS has none; their
// system Python 3.8 untouched). A Host only takes fragments built from its own revision, so each board gets exactly
// the checkout, uncommitted changes included. GOS's own Host runs from the checkout itself (its full venv).
//
// Routers: every Host is its own zenoh router. AOS's only robot-LAN link is a ~5 MB/s USB adapter, so AOS and NOS link
// over the gigabit lidar network (10.21.33.0/24) and NOS links to GOS over the robot LAN: AOS dials NOS's lidar-network
// port 7448 (NOS's Host listens there in both modes), NOS dials GOS:7447, and AOS listens only on the lidar network.
// NOS:7447 is the router everything else dials. In vendor mode the drdds-zenoh-bridge owns it and NOS's Host is
// dimos-host.service on :7448; in rust mode (bridge stopped) NOS's Host is dimos-host-router.service on :7447. The two
// units conflict; the one that fits whether the bridge runs now is enabled.
import type { Params } from "./board.ts"

export const DIMOS_CHECKOUT = "/var/opt/robot/data/dimos"
/** where GOS stages the boards' copy (the same path on every board) */
export const HOST_DEST = "/var/opt/robot/data/dimos_host"
export const UV = "/home/user/.local/bin/uv"
export const UV_PYTHON = "/home/user/.local/share/uv/python"
/** the M20's USD meshes (git-lfs), which the boards need as real files */
export const M20_ASSETS = "dimos/robot/deeprobotics/m20/assets"
/** the staged copy's revision, written by the stage step (rsynced with it) */
export const STAGED_REVISION = `${HOST_DEST}/.git/m20tool-revision`
/** the staged revision this board's Host was last (re)started with */
export const STARTED_REVISION = "/home/user/.local/state/m20tool/dimos-host-revision"
export const BRIDGE = "drdds-zenoh-bridge.service"
export const UNIT_DIR = "/etc/systemd/system"

export type HostName = "gos" | "aos" | "nos" | "nos-router"
export const HOST_NAMES: HostName[] = ["gos", "aos", "nos", "nos-router"]
/** where a Host runs: its cores (HOST__CPUS: the Host and its zenoh router), its fragments' cores before modules pin
 * themselves (HOST__FRAGMENT_CPUS, empty = every core), its nice level, and its zenoh rx worker threads (unset = zenoh's) */
export type Placement = { cpus: string; fragmentCpus: string; nice: number; rxThreads?: number }
/** install_dimos_host.sh's values; NOS's router on core 6 alone (dimSLAM takes 4-5, the Airy drivers 7: m20's
 * constants.py), at nice 0, with 4 rx threads. GOS: every core with dimSLAM on NOS (m20's default; on GOS: 0-3,6-7) */
export const DEFAULT_PLACEMENT: Record<HostName, Placement> = {
    gos: { cpus: "0-7", fragmentCpus: "", nice: 10 },
    aos: { cpus: "1-3", fragmentCpus: "", nice: 10 },
    nos: { cpus: "0-3", fragmentCpus: "", nice: 10 },
    "nos-router": { cpus: "6", fragmentCpus: "", nice: 0, rxThreads: 4 },
}
export const placementOf = (p: Params, name: HostName): Placement => ({
    ...DEFAULT_PLACEMENT[name],
    ...p.hostPlacement?.[name],
})

/** the one place a Host's placement goes into its unit (needs a dimos with HOST__CPUS: jeff/feat/host_cpus) */
export function placementLines(placement: Placement): string[] {
    return [
        "# Where the Host and its zenoh router run, and its fragments' cores until their modules pin themselves",
        `Environment=HOST__CPUS=${placement.cpus}`,
        `Environment=HOST__FRAGMENT_CPUS=${placement.fragmentCpus}`,
        `Nice=${placement.nice}`,
        ...(placement.rxThreads ? [`Environment=ZENOH_RUNTIME=(rx:(worker_threads:${placement.rxThreads}))`] : []),
    ]
}

type Board = "gos" | "aos" | "nos"
type Link = { lanIp?: string; lidarListen?: string; connect: string; tags: string; port: number; routerPort?: number }
const LINKS: Record<Board, Link> = {
    aos: {
        lidarListen: "tcp/10.21.33.103:7447",
        connect: "tcp/10.21.33.106:7448",
        tags: "board=aos,m20,lidar,imu,ecan,camera",
        port: 7447,
    },
    nos: {
        lanIp: "10.21.31.106",
        lidarListen: "tcp/10.21.33.106:7448",
        connect: "tcp/10.21.31.104:7447",
        tags: "board=nos,m20",
        port: 7448,
        routerPort: 7447,
    },
    gos: { lanIp: "10.21.31.104", connect: "", tags: "board=gos,m20", port: 7447 },
}

/** loopback first (the Host's own fragments dial it), the robot LAN when the board listens there, the lidar network */
const listen = (link: Link, port: number) =>
    [
        `tcp/127.0.0.1:${port}`,
        ...(link.lanIp ? [`tcp/${link.lanIp}:${port}`] : []),
        ...(link.lidarListen ? [link.lidarListen] : []),
    ]
        .join(",")

function unitText(board: Board, home: string, port: number, role: string, placement: Placement, conflicts?: string) {
    const link = LINKS[board]
    return [
        "[Unit]",
        `Description=DimOS Host ${board} on :${port} (${role}): zenoh router + fragment supervisor`,
        "After=network-online.target",
        "Wants=network-online.target",
        ...(conflicts ? [`Conflicts=${conflicts}`] : []),
        "",
        "[Service]",
        "User=user",
        `WorkingDirectory=${home}`,
        `ExecStart=${home}/.venv/bin/dimos host start --foreground`,
        `Environment=PATH=${home}/.venv/bin:/usr/local/bin:/usr/bin:/bin`,
        `Environment=HOST__LISTEN=${listen(link, port)}`,
        "# gossip off: a Host links only to the routers it dials (NOS would hand AOS GOS's robot-LAN locator)",
        `Environment=HOST__NAME=${board} HOST__TAGS=${link.tags} HOST__CONNECT=${link.connect} HOST__AUTODISCOVERY=false HOST__GOSSIP=false`,
        ...placementLines(placement),
        "# zenoh's shared memory mlocks its segments and drops samples past the cap (eclipse-zenoh/zenoh#2788)",
        "LimitMEMLOCK=infinity",
        "# raw capture for M20BodyImuSniff, SCHED_FIFO + own-core pinning for the M20 controller; fragments inherit both",
        "AmbientCapabilities=CAP_NET_RAW CAP_SYS_NICE",
        "LimitRTPRIO=99",
        "# dialout for YesenseImu on /dev/ttyS9, video for the Rockchip encoder and cameras",
        "SupplementaryGroups=dialout video",
        "Restart=always",
        "RestartSec=3",
        "KillSignal=SIGINT",
        "TimeoutStopSec=45",
        "",
        "[Install]",
        "WantedBy=multi-user.target",
        "",
    ].join("\n")
}

/** a board's dimos Host unit files (unit name -> text); GOS's Host runs from the checkout, the boards' from HOST_DEST */
export function hostUnits(board: Board, p: Params): Record<string, string> {
    if (board === "gos") {
        const home = p.dimosCheckout ?? DIMOS_CHECKOUT
        return { "dimos-host.service": unitText("gos", home, 7447, "the board's Host", placementOf(p, "gos")) }
    }
    if (board === "aos") {
        return { "dimos-host.service": unitText("aos", HOST_DEST, 7447, "the board's Host", placementOf(p, "aos")) }
    }
    return {
        "dimos-host.service": unitText(
            "nos",
            HOST_DEST,
            7448,
            "vendor mode, beside the drdds bridge",
            placementOf(p, "nos"),
            "dimos-host-router.service",
        ),
        "dimos-host-router.service": unitText(
            "nos",
            HOST_DEST,
            7447,
            "rust mode, the robot's router",
            placementOf(p, "nos-router"),
            "dimos-host.service",
        ),
    }
}

/**
 * NOS's dimos-host step in POSIX sh (NOS has no m20tool), run there over ssh (root for apply / revert). check and
 * revert-check print a "todo <what>" line per thing to do, or "missing <why>" when nothing is staged there yet. The
 * wanted unit: dimos-host-router when the bridge isn't running (rust mode), else dimos-host. `root` is for tests.
 */
export function nosHostShell(mode: "check" | "apply" | "revert-check" | "revert", p: Params, root = ""): string {
    const units = hostUnits("nos", p)
    const names = Object.keys(units)
    const head = [
        `R='${root}'; d="$R${UNIT_DIR}"; staged="$R${STAGED_REVISION}"; started="$R${STARTED_REVISION}"`,
        `if systemctl is-active -q ${BRIDGE}; then want=dimos-host.service; other=dimos-host-router.service; else want=dimos-host-router.service; other=dimos-host.service; fi`,
    ]
    const writeUnits = [
        `t=$(mktemp -d)`,
        ...names.map((name) => `cat > "$t/${name}" <<'M20TOOL_UNIT'\n${units[name]}M20TOOL_UNIT`),
    ]
    const enabled = (unit: string) => `[ "$(systemctl is-enabled ${unit} 2>/dev/null)" = enabled ]`
    const sameRevision = `[ "$(cat "$started" 2>/dev/null)" = "$(cat "$staged")" ]`
    if (mode === "check") {
        return [
            ...head,
            `[ -e "$staged" ] || { echo "missing nothing staged at ${HOST_DEST} on NOS yet"; exit 0; }`,
            ...writeUnits,
            `for u in ${
                names.join(" ")
            }; do cmp -s "$t/$u" "$d/$u" || echo "todo ${UNIT_DIR}/$u missing or different"; done`,
            `rm -rf "$t"`,
            `${enabled("$want")} || echo "todo $want not enabled"`,
            `! ${enabled("$other")} || echo "todo $other enabled (it conflicts with $want)"`,
            `systemctl is-active -q $want || echo "todo $want not running"`,
            `${sameRevision} || echo "todo $want started before the staged revision"`,
        ].join("\n")
    }
    if (mode === "apply") {
        return [
            ...head,
            `[ -e "$staged" ] || exit 0`,
            ...writeUnits,
            `changed=`,
            `for u in ${
                names.join(" ")
            }; do cmp -s "$t/$u" "$d/$u" || { mkdir -p "$d"; cp "$t/$u" "$d/$u"; chmod 644 "$d/$u"; changed=1; }; done`,
            `rm -rf "$t"`,
            `[ -z "$changed" ] || systemctl daemon-reload`,
            `! ${enabled("$other")} || systemctl disable $other`,
            `${enabled("$want")} || systemctl enable $want`,
            // a Host reads its revision once at start; Conflicts= stops the other one
            `if [ -n "$changed" ] || ! systemctl is-active -q $want || ! ${sameRevision}; then systemctl restart $want; fi`,
            `${sameRevision} || { mkdir -p "$(dirname "$started")"; cat "$staged" > "$started"; chown user:user "$started" 2>/dev/null || true; }`,
        ].join("\n")
    }
    if (mode === "revert-check") {
        return [
            ...head,
            `for u in ${names.join(" ")}; do [ ! -e "$d/$u" ] || echo "todo ${UNIT_DIR}/$u is there"; done`,
        ]
            .join("\n")
    }
    return [
        ...head,
        `changed=`,
        `for u in ${
            names.join(" ")
        }; do [ -e "$d/$u" ] || continue; systemctl disable --now $u; rm -f "$d/$u"; changed=1; done`,
        `[ -z "$changed" ] || systemctl daemon-reload`,
        `rm -f "$started"`,
    ].join("\n")
}

export type HostFlags = {
    dimosCheckout?: string
    zenohWheel?: string
    hostCpus?: string[]
    hostFragmentCpus?: string[]
    hostNice?: string[]
    routerRxThreads?: number
}
/** the CLI's `--host-cpus nos-router=6`-style flags as the steps' parameters */
export function hostParamsFrom(flags: HostFlags): Pick<Params, "dimosCheckout" | "zenohWheel" | "hostPlacement"> {
    const placement: NonNullable<Params["hostPlacement"]> = {}
    const each = (values: string[] | undefined, set: (name: HostName, value: string) => void) => {
        for (const value of values ?? []) {
            const [name, ...rest] = value.split("=")
            if (!HOST_NAMES.includes(name as HostName) || !rest.length) {
                throw new Error(`"${value}": expected <${HOST_NAMES.join("|")}>=<value>`)
            }
            set(name as HostName, rest.join("="))
        }
    }
    const of = (name: HostName) => (placement[name] ??= {})
    each(flags.hostCpus, (name, value) => (of(name).cpus = value))
    each(flags.hostFragmentCpus, (name, value) => (of(name).fragmentCpus = value))
    each(flags.hostNice, (name, value) => (of(name).nice = Number(value)))
    if (flags.routerRxThreads !== undefined) {
        of("nos-router").rxThreads = flags.routerRxThreads
    }
    return { dimosCheckout: flags.dimosCheckout, zenohWheel: flags.zenohWheel, hostPlacement: placement }
}
