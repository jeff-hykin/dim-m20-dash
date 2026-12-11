// The theme-test page (theme-test.html): the real App in fixed states, one section each, for screenshots in every
// skin. ?section=<name> shows one full-window section; without it every section is stacked (each in its own frame).
// the stand-ins (clock, network) are installed before any app module runs: the app's modules are imported below,
// dynamically, after stubs.ts has run
import {
    clickAll,
    coarsePointer,
    markOverviewReady,
    markReady,
    NOW,
    paintCamera,
    resetStorage,
    setRoutes,
} from "./stubs.ts"
import "../dim-app/source/theme.css"
import "../app.css"
import type { AppState, Board, Robot, Settings } from "../api.ts"
import type { CameraName, Cloud } from "../live.ts"

const sample = (cpu: number, mem: number, temps: [string, number][]) => ({
    t: NOW,
    cpu: { total: cpu, cores: [cpu - 6, cpu + 4, cpu - 2, cpu + 9] },
    load: [1.2, 0.9, 0.7],
    uptimeS: 86_400 + 3_600 * 5,
    mem: { totalMb: 15_820, usedMb: Math.round(15_820 * mem / 100), percent: mem },
    temps: temps.map(([name, celsius]) => ({ name, celsius })),
})
/** two minutes of CPU history, one point every 2 s, a fixed wave */
const history = (base: number) =>
    Array.from({ length: 60 }, (_, i) => ({
        t: NOW - (59 - i) * 2000,
        total: Math.round(base + 12 * Math.sin(i / 5) + 5 * Math.sin(i / 1.7)),
        cores: [],
    }))
const ok = (text: string) => ({ level: "ok" as const, text })

const board = (
    name: string,
    label: string,
    role: string,
    host: string,
    cpu: number,
    extra: Partial<Board> = {},
): Board => ({
    name,
    label,
    role,
    hosts: [host],
    link: { state: "up", host, error: null },
    reachable: true,
    indicators: { network: ok("eth0 1 Gb/s"), stats: ok("live"), lidar: ok("2 lidars"), dimos: ok("m20-nav running") },
    stale: false,
    latest: sample(cpu, 41, [["cpu", 58], ["gpu", 52]]),
    history: history(cpu),
    ...extra,
})

const BOARDS: Board[] = [
    board("gos", "GOS", "navigation", "10.21.31.106", 38),
    board("aos", "AOS", "motion", "10.21.31.103", 22, {
        indicators: {
            network: ok("eth0 1 Gb/s"),
            stats: ok("live"),
            lidar: { level: "off", text: "none" },
            dimos: { level: "warn", text: "not installed" },
        },
    }),
    board("nos", "NOS", "perception", "10.21.31.104", 64, {
        indicators: {
            network: { level: "bad", text: "eth0 down" },
            stats: { level: "warn", text: "stale 8 s" },
            lidar: { level: "unknown", text: "?" },
            dimos: { level: "off", text: "-" },
        },
        stale: true,
    }),
]

const joints = ["LeftFront", "RightFront", "LeftBack", "RightBack"].flatMap((leg, l) =>
    ["HipX", "HipY", "Knee", "Wheel"].map((part, p) => ({
        joint: `${leg}${part}`,
        motor: 38 + l * 3 + p * 6,
        driver: 35 + l * 2 + p * 4,
    }))
)

const battery = (level: number, charging = false) => ({ level, voltage: 50.4, celsius: 31, charging, present: true })
const ROBOT: Robot = {
    link: "up",
    host: "10.21.31.103",
    source: "fake",
    error: null,
    reportAt: NOW - 200,
    basic: {
        motion: 1,
        motionName: "Standing",
        gait: 1,
        gaitName: "basic",
        charge: 0,
        chargeName: "not charging",
        hardEstop: false,
        usage: "navigation",
        usageMode: 1,
        sleep: "awake",
        singleBattery: false,
        version: "1.4.2",
    },
    motion: { roll: 0.01, pitch: -0.02, yaw: 0.3, height: 0.42, vx: 0, vy: 0, wz: 0, remainKm: 6.2 },
    battery: { left: battery(78), right: battery(74) },
    joints,
    hottestMotor: { joint: "RightBackKnee", celsius: 59 },
    hottestDriver: { joint: "RightBackKnee", celsius: 49 },
    errors: [],
}

const STREAMS = [
    {
        name: "tele_cmd_vel",
        type: "geometry_msgs.Twist",
        direction: "in",
        module: "M20Connection",
        channel: "dimos/tele_cmd_vel",
    },
    { name: "odom", type: "nav_msgs.Odometry", direction: "out", module: "M20Connection", channel: "dimos/odom" },
    {
        name: "front_camera_image",
        type: "sensor_msgs.CompressedImage",
        direction: "out",
        module: "M20Connection",
        channel: "dimos/front_camera_image",
    },
    {
        name: "slam_body_points",
        type: "sensor_msgs.PointCloud2",
        direction: "out",
        module: "Slam",
        channel: "dimos/slam_body_points",
    },
]

const STATE: AppState = {
    mode: "blueprint",
    source: "fake",
    boards: BOARDS,
    blueprint: {
        running: true,
        blueprint: "m20-nav",
        runId: "run-7f3a",
        error: null,
        streams: STREAMS,
        connection: { id: "m20connection", rpcs: ["standup", "liedown", "dock", "set_gait"] },
        peeked: { odom: { type: "nav_msgs.Odometry", value: { x: 0.6, y: -0.4 }, ts: NOW - 100, at: NOW - 100 } },
    },
    directMotion: null,
    driving: { ok: true, reason: null, fixable: false, known: true },
    direct: { moving: false, axes: [0, 0, 0], busy: null },
    record: {
        active: true,
        file: "m20_2026-11-20_14-58-12.mcap",
        files: ["m20_2026-11-20_14-58-12.mcap"],
        startedAt: NOW - 95_000,
        seconds: 95,
        bytes: 812_000_000,
        partBytes: 812_000_000,
        messages: 96_300,
        dropped: 3,
        freeBytes: 120_000_000_000,
        streams: {
            front_camera_image: { written: 1400, received: 1402, skipped: 0, dropped: 2 },
            slam_body_points: { written: 950, received: 950, skipped: 0, dropped: 0 },
        },
        tap: { state: "running", error: null },
        space: {
            freeBytes: 120_000_000_000,
            reserveBytes: 1_000_000_000,
            bytesPerSecond: 8_500_000,
            rateSource: "measured",
            estimate: false,
            secondsLeft: 13_900,
            low: false,
        },
    },
    robot: ROBOT,
    now: NOW,
}

const SETTINGS: Settings = {
    boards: BOARDS.map((b) => ({ name: b.name, label: b.label, hosts: b.hosts, role: b.role ?? undefined })),
    source: "fake",
    mode: "blueprint",
    blueprintStreams: ["odom", "slam_body_points"],
}

type Section = {
    title: string
    state: AppState
    storage?: Record<string, unknown>
    clicks?: string[]
    coarse?: boolean
    failState?: boolean
}

/** on a phone the left panels are a drawer: opened first by the sections about them */
const DRAWER = matchMedia("(max-width: 820px)").matches ? [".panels-btn"] : []

/** every left panel open (the app folds Streams and Settings by default) */
const OPEN = { "m20.collapsed": { c: [] } }

export const SECTIONS: Record<string, Section> = {
    camera: { title: "Main view: front camera, rear in the corner, the map card", state: STATE, storage: OPEN },
    map: {
        title: "Main view: the 3D map and scan, camera in the corner",
        state: STATE,
        storage: { ...OPEN, "m20.view": { main: "map", camera: "front", mini: true } },
    },
    panels: {
        title: "Left panels below Robot and Boards: Blueprint, Speed, Streams, Settings",
        state: STATE,
        storage: { "m20.collapsed": { c: ["Robot", "Boards"] } },
        clicks: DRAWER,
    },
    settings: {
        title: "The Settings panel (every other left panel folded)",
        state: STATE,
        storage: { "m20.collapsed": { c: ["Robot", "Boards", "Blueprint", "Speed", "Streams"] } },
        clicks: DRAWER,
    },
    "panels-open": { title: "Panels drawer (phone)", state: STATE, storage: OPEN, clicks: [".panels-btn"] },
    "record-options": { title: "Record options", state: STATE, storage: OPEN, clicks: ['[data-ui="record.options"]'] },
    confirm: { title: "Confirm a motion", state: STATE, storage: OPEN, clicks: ['[data-ui="motion.liedown"]'] },
    direct: {
        title: "Direct mode, driving off, robot errors, low battery",
        state: {
            ...STATE,
            mode: "direct",
            blueprint: {
                ...STATE.blueprint!,
                running: false,
                blueprint: null,
                streams: [],
                connection: null,
                peeked: {},
            },
            driving: { ok: false, reason: "the robot is lying down: stand it up first", fixable: true, known: true },
            record: {
                active: false,
                space: {
                    ...((STATE.record as { space: NonNullable<AppState["record"]["space"]> }).space),
                    secondsLeft: 240,
                    low: true,
                    rateSource: "last_recording",
                    estimate: true,
                },
            },
            robot: {
                ...ROBOT,
                basic: {
                    ...ROBOT.basic!,
                    motion: 4,
                    motionName: "Lying down",
                    usage: "regular",
                    usageMode: 0,
                    charge: 2,
                    chargeName: "charging",
                },
                battery: { left: battery(12, true), right: battery(27, true) },
                errors: [{
                    code: 0x3004,
                    hex: "0x3004",
                    name: "left front wheel encoder",
                    component: 3,
                    parts: ["LeftFrontWheel"],
                }],
            },
        },
        storage: OPEN,
        clicks: DRAWER,
    },
    overheat: {
        title: "Overheat warning",
        state: {
            ...STATE,
            robot: {
                ...ROBOT,
                joints: joints.map((j) => j.joint === "LeftBackKnee" ? { ...j, motor: 82 } : j),
                hottestMotor: { joint: "LeftBackKnee", celsius: 82 },
                errors: [{
                    code: 0x8001,
                    hex: "0x8001",
                    name: "motor overheat",
                    component: 8,
                    parts: ["LeftBackKnee"],
                }],
            },
        },
        storage: OPEN,
        clicks: DRAWER,
    },
    estop: {
        title: "Hard e-stop, robot link down, a board unreachable",
        state: {
            ...STATE,
            boards: BOARDS.map((b, i) =>
                i === 2
                    ? {
                        ...b,
                        reachable: false,
                        link: {
                            state: "down",
                            host: null,
                            error: "ssh: connect to host 10.21.31.104 port 22: No route to host",
                        },
                        latest: null,
                        history: [],
                    }
                    : b
            ),
            robot: { ...ROBOT, basic: { ...ROBOT.basic!, hardEstop: true, motion: 2, motionName: "E-stop" } },
        },
        storage: OPEN,
        clicks: DRAWER,
    },
    touch: { title: "Touch: thumb sticks", state: STATE, coarse: true },
    "no-backend": { title: "Backend not answering", state: STATE, failState: true },
}

const params = new URLSearchParams(location.search)
const name = params.get("section")

/** a camera's picture as JPEG bytes: the rear one is the front one mirrored */
function jpeg(camera: CameraName): Uint8Array {
    const canvas = document.createElement("canvas")
    canvas.width = 640
    canvas.height = 360
    const context = canvas.getContext("2d")!
    if (camera === "rear") {
        context.translate(640, 0)
        context.scale(-1, 1)
    }
    paintCamera(context, 640, 360)
    const url = canvas.toDataURL("image/jpeg", 0.9)
    return Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0))
}

if (name && SECTIONS[name]) {
    const section = SECTIONS[name]
    resetStorage(section.storage ?? {})
    if (section.coarse) {
        coarsePointer()
    }
    setRoutes({
        "api/state": section.failState
            ? () => new Response(JSON.stringify({ error: "connection refused" }), { status: 502 })
            : section.state,
        "api/settings": SETTINGS,
        "api/record/options": {
            options: {
                streams: {
                    cameras: { on: true, maxHz: 10 },
                    lidar: { on: true, maxHz: null },
                    odom: { on: true, maxHz: null },
                    logs: { on: false, maxHz: null },
                },
                label: "hallway",
                folder: "~/recordings",
                splitMinutes: 10,
                splitMb: null,
            },
            groups: [
                {
                    id: "cameras",
                    label: "Cameras",
                    about: "front and rear JPEG",
                    keys: ["front_camera_image", "rear_camera_image"],
                    fullRate: "15 Hz",
                },
                {
                    id: "lidar",
                    label: "Lidar",
                    about: "slam_body_points, local_map",
                    keys: ["slam_body_points"],
                    fullRate: "10 Hz",
                },
                { id: "odom", label: "Odometry", about: "tf, odom", keys: ["odom"], fullRate: "50 Hz" },
                {
                    id: "logs",
                    label: "System logs",
                    about: "each board's health and journal",
                    keys: [],
                    fullRate: "0.5 Hz",
                },
            ],
        },
        "api/recordings": {
            recordings: [
                {
                    file: "m20_2026-11-20_14-58-12.mcap",
                    bytes: 812_000_000,
                    modified: "2026-11-20T15:04:00Z",
                    recording: true,
                },
                {
                    file: "m20_2026-11-19_10-02-40.mcap",
                    bytes: 2_310_000_000,
                    modified: "2026-11-19T10:40:00Z",
                    recording: false,
                },
            ],
        },
        "/gateways/desktop/info/apps": [], // dimos-yaml-check: ignore (a stub route for the theme-test page)
        "POST /gateways/desktop/ui/notifications": { id: "n1" },
    })
    const [{ createRoot }, { App }, { initTheme }, live] = await Promise.all([
        import("react-dom/client"),
        import("../App.tsx"),
        import("../dim-app/source/theme.js"),
        import("../live.ts"),
    ])
    // the fake world, held still: its room once, a fixed scan and pose, one picture per camera, and no timers
    const frames = { front: jpeg("front"), rear: jpeg("rear") }
    live.FakeWorld.prototype.camera = function (camera: CameraName, onFrame) {
        const timer = setTimeout(() => onFrame({ kind: "jpeg", data: frames[camera], stamp: NOW }), 0)
        return () => clearTimeout(timer)
    }
    live.Live.prototype.startFake = function () {
        if (this.fake) {
            return
        }
        this.stop()
        const world = new live.FakeWorld(this)
        world.stop()
        this.fake = world
        const room = this.map.last!.xyz
        const [x0, y0, yaw] = [0.6, -0.4, 0.3]
        const [c, s] = [Math.cos(-yaw), Math.sin(-yaw)]
        const scan: number[] = []
        for (let i = 0; i < room.length; i += 6) {
            const dx = room[i] - x0
            const dy = room[i + 1] - y0
            if (dx * dx + dy * dy < 36) {
                scan.push(dx * c - dy * s, dx * s + dy * c, room[i + 2] - 0.35)
            }
        }
        const cloud: Cloud = { xyz: Float32Array.from(scan), count: scan.length / 3, at: NOW }
        this.scan.emit(cloud)
        this.pose.emit({ x: x0, y: y0, z: 0, qx: 0, qy: 0, qz: Math.sin(yaw / 2), qw: Math.cos(yaw / 2), at: NOW })
        this.link.emit("connected")
    }
    initTheme()
    createRoot(document.getElementById("root")!).render(<App />)
    void (async () => {
        await clickAll(section.clicks ?? [])
        // drawn: the main camera's first frame or the 3D view's scan (with a backend), then the 3D views' next paint
        await markReady(() =>
            !!section.failState ||
            !!document.querySelector(".main-view.camera.live") ||
            (!!document.querySelector(".main-view.map") && /k pts/.test(document.body.innerText))
        )
    })()
} else {
    // every section, each in its own frame (the App fills its window)
    const skin = params.get("skin")
    const root = document.getElementById("root")!
    for (const el of [document.documentElement, document.body]) {
        el.style.overflow = "auto"
        el.style.height = "auto"
    }
    root.innerHTML = Object.entries(SECTIONS).map(([id, s]) =>
        `<section class="tt-section"><h2 class="dim-label" style="box-sizing:border-box;width:100vw;padding:16px;margin:0;white-space:normal;overflow-wrap:anywhere;color:var(--dimos-desktop--primary--fg--muted)">${s.title} · <code>${id}</code></h2>` +
        `<iframe loading="lazy" title="${id}" src="?section=${id}${
            skin ? `&skin=${skin}` : ""
        }" style="display:block;width:100%;height:900px;border:0;border-top:1px solid var(--dimos-desktop--line--normal)"></iframe></section>`
    ).join("")
    markOverviewReady()
}
