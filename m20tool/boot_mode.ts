// m20tool boot_mode rust|vendor [--now]: which stack the dog runs.
//
// Without --now it sets only the NEXT boot, nothing started or stopped (a standing robot keeps rl_deploy). rust: the
// vendor units below disabled (not masked, so a later `--now vendor` can start them), NOS's Host as the robot's :7447
// router, AOS's start.service (PTP, Wi-Fi, eth2, log cleanup) without its RTSP camera server (it holds /dev/video0 and
// /dev/video2), and GOS's m20-autostart.service, which launches the m20 blueprint through DimOS Desktop once the three
// Hosts are up (the run charges the dog: the controller enables charging only while m20 runs). ctrlmcu (fans, LEDs,
// lidar power) goes too once GOS's dimos checkout runs M20CtrlMcu in its place; with an older checkout it stays.
//
// --now also switches the running dog: rust stops the vendor units (only while the dog is down or docked), swaps NOS's
// Host to the router, restarts the Hosts and launches m20; vendor stops the run and starts the vendor units.
import { POLICY_DIR } from "./policies.ts"
import { DIMOS_CHECKOUT, GOS_LOCAL_ROUTER, STAGED_REVISION } from "./dimos_host.ts"
import { type BoardName, type Exec, query, type RobotState, safeToStopLegs, VENDOR_UNITS } from "./modes.ts"

export type BootMode = "rust" | "vendor"

/** `dimos run m20`'s args for rust mode: the controller owns the bus and walks, the IMU read off the UART */
export const RUST_RUN_ARGS = [
    "--choice",
    "M20Joints=controller",
    "--choice",
    "M20Walker=controller",
    "--choice",
    "M20BodyImu=serial",
    `--m20controller.policy-dir=${POLICY_DIR}`,
    "--zenoh-connect",
    GOS_LOCAL_ROUTER,
]
/** on GOS, yours: more `dimos run m20` args (one per line, # comments), e.g. the premap, which m20 asks for at launch */
export const RUN_ARGS_FILE = "/home/user/.config/m20tool/m20_run_args"

/** the vendor units rust mode stops, in stop order (vendor mode starts them in reverse): ctrlmcu only once dimos's
 * M20CtrlMcu takes /dev/ttyS3 in its place (vendor mode starts every one) */
export const switchUnits = (ctrlmcuReplaced: boolean) =>
    VENDOR_UNITS.filter((u) => ctrlmcuReplaced || u.unit !== "ctrlmcu.service")
const M20_BLUEPRINT = `${DIMOS_CHECKOUT}/dimos/robot/deeprobotics/m20/blueprints/m20.py`
/** GOS's checkout runs M20CtrlMcu (fans, LEDs, lidar power) in ctrlmcu's place, and the run args don't turn it off */
export async function dimosRunsCtrlmcu(dog: Pick<Dog, "exec" | "readRunArgs">): Promise<boolean> {
    if (runArgs(dog.readRunArgs()).some((arg) => /^M20CtrlMcu=(?!dimos$)/.test(arg))) {
        return false
    }
    return (await dog.exec("GOS", `grep -q M20CtrlMcu.blueprint ${M20_BLUEPRINT}`, false)).code === 0
}
/** vendor processes that run no robot code (logs only): off at boot too */
const LOG_ONLY: { board: BoardName; unit: string }[] = [
    { board: "GOS", unit: "rte_checker.service" },
    { board: "AOS", unit: "rte_checker.service" },
    { board: "NOS", unit: "rte_checker.service" },
    { board: "AOS", unit: "serial-logger.service" },
]
export const BOOT_START_SCRIPT = "/usr/local/lib/m20tool/start_without_rtsp.sh"
export const BOOT_START_DROPIN = "/etc/systemd/system/start.service.d/no-rtsp.conf"
export const BOOT_BACKUP = "/etc/systemd/system.before-boot-mode.tar.gz"
export const AUTOSTART_UNIT = "/etc/systemd/system/m20-autostart.service"
const DESKTOP = "http://127.0.0.1:5555"
const DIMOS = `${DIMOS_CHECKOUT}/.venv/bin/dimos`

export const AUTOSTART_UNIT_TEXT = `[Unit]
Description=m20tool boot_mode rust: launch the m20 blueprint through DimOS Desktop once GOS, AOS and NOS's Hosts are up
After=network-online.target dimos-host.service
Wants=network-online.target dimos-host.service

[Service]
Type=oneshot
User=user
ExecStart=/usr/local/bin/m20tool launch_m20 --wait 900
TimeoutStartSec=960

[Install]
WantedBy=multi-user.target
`

const quote = (value: string) => `'${value.replaceAll("'", `'\\''`)}'`

/** The root script for one board: idempotent; enable / disable and files only, then a daemon-reload. */
export function bootScript(board: BoardName, mode: BootMode, ctrlmcuReplaced: boolean): string {
    const units = [...switchUnits(mode === "vendor" || ctrlmcuReplaced), ...LOG_ONLY]
        .filter((u) => u.board === board)
        .map((u) => u.unit)
    const verb = mode === "rust" ? "disable" : "enable"
    const lines = [
        "set -eu",
        // the first switch keeps the shipped unit links
        `[ -e ${BOOT_BACKUP} ] || tar -czf ${BOOT_BACKUP} -C /etc/systemd system`,
        `for u in ${
            units.join(" ")
        }; do if [ -n "$(systemctl list-unit-files --no-legend $u)" ]; then systemctl ${verb} -q $u; fi; done`,
    ]
    if (board === "NOS") {
        lines.push(
            mode === "rust"
                ? "systemctl disable -q dimos-host.service; systemctl enable -q dimos-host-router.service"
                : "systemctl disable -q dimos-host-router.service; systemctl enable -q dimos-host.service",
        )
    }
    if (board === "AOS") {
        if (mode === "rust") {
            const dir = BOOT_START_DROPIN.slice(0, BOOT_START_DROPIN.lastIndexOf("/"))
            lines.push(
                `mkdir -p /usr/local/lib/m20tool ${dir}`,
                `{ echo '#!/bin/bash'; echo '# m20tool boot_mode rust: the vendor start.sh without its RTSP camera server'; grep -v -e 'rtsp_service/start_server.sh' -e '^#!' /opt/robot/scripts/start.sh; } > ${BOOT_START_SCRIPT}.new`,
                `chmod 755 ${BOOT_START_SCRIPT}.new && mv ${BOOT_START_SCRIPT}.new ${BOOT_START_SCRIPT}`,
                `printf '%s\\n' '# m20tool boot_mode rust: start.sh without the RTSP camera server' '[Service]' 'ExecStart=' 'ExecStart=/bin/bash ${BOOT_START_SCRIPT}' > ${BOOT_START_DROPIN}`,
            )
        } else {
            lines.push(`rm -f ${BOOT_START_DROPIN}`)
        }
    }
    if (board === "GOS") {
        lines.push(
            mode === "rust"
                ? `printf '%s' ${
                    quote(AUTOSTART_UNIT_TEXT)
                } > ${AUTOSTART_UNIT}; systemctl daemon-reload; systemctl enable -q m20-autostart.service`
                : `if [ -e ${AUTOSTART_UNIT} ]; then systemctl disable -q m20-autostart.service; fi`,
        )
    }
    lines.push("systemctl daemon-reload")
    return lines.join("\n")
}

/** `dimos run m20`'s args: RUST_RUN_ARGS, then RUN_ARGS_FILE's */
export function runArgs(fileText: string | null): string[] {
    const extra = (fileText ?? "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    return [...RUST_RUN_ARGS, ...extra]
}

/** what `dimos host ls` (against GOS's router) lists: the boards whose Host answers, with their revisions */
export function parseHosts(stdout: string): Map<string, string> {
    const hosts = new Map<string, string>()
    for (const line of stdout.split("\n")) {
        const words = line.trim().split(/\s+/)
        if (["aos", "gos", "nos"].includes(words[0] ?? "")) {
            hosts.set(words[0], words.find((w) => /^[0-9a-f]{10}$/.test(w)) ?? "")
        }
    }
    return hosts
}

/** what launch_m20 and --now need from the dog and from Desktop (fakes in the tests) */
export type Dog = {
    exec: Exec
    robot: () => Promise<RobotState>
    /** Desktop's POST /gateways/dimos/active/exec: the HTTP status, or null when Desktop doesn't answer */
    desktopExec: (args: string[]) => Promise<{ status: number; body: string } | null>
    sleep: (seconds: number) => Promise<void>
    readRunArgs: () => string | null
}

const runUp = async (dog: Dog) =>
    (await dog.exec("GOS", `${DIMOS} status 2>/dev/null`, false)).stdout.includes("Run ID")

/** Launches m20 through Desktop (so the app shows the run, with its Stop / Restart) once all three Hosts answer on the
 * checkout's commit; nothing when a run is already up. Retries for `waitSeconds` (a boot: Hosts and Desktop starting). */
export async function launchM20(dog: Dog, waitSeconds: number, out: (line: string) => void): Promise<number> {
    const args = ["m20", ...runArgs(dog.readRunArgs())]
    const commit = (await dog.exec("GOS", `git -C ${DIMOS_CHECKOUT} rev-parse --short=10 HEAD`, false)).stdout.trim()
    let why = ""
    for (let waited = 0;; waited += 5) {
        if (await runUp(dog)) {
            out("a dimos run is up: not launching another")
            return 0
        }
        const listed = await dog.exec("GOS", `ZENOH_CONNECT=${GOS_LOCAL_ROUTER} timeout 20 ${DIMOS} host ls`, false)
        const hosts = parseHosts(listed.stdout)
        const missing = ["gos", "aos", "nos"].filter((h) => hosts.get(h) !== commit)
        if (missing.length) {
            why = `Hosts not up on ${commit}: ${missing.map((h) => `${h} (${hosts.get(h) || "none"})`).join(", ")}`
        } else {
            const answer = await dog.desktopExec(args)
            if (answer && answer.status < 300) {
                out(`launched through Desktop: dimos run ${args.join(" ")}`)
                return 0
            }
            if (answer?.status === 409) {
                out("Desktop says a run is up: not launching another")
                return 0
            }
            why = answer
                ? `Desktop answered ${answer.status}: ${answer.body.slice(0, 300)}`
                : `Desktop (${DESKTOP}) doesn't answer`
        }
        if (waited >= waitSeconds) {
            out(`not launched: ${why}`)
            return 1
        }
        await dog.sleep(5)
    }
}

/** GOS's checkout revision as dimos's code_revision spells it: the commit, plus a digest of the uncommitted diff */
const REVISION =
    `c=$(git -C ${DIMOS_CHECKOUT} rev-parse HEAD) && d=$(git -C ${DIMOS_CHECKOUT} diff HEAD --full-index --no-ext-diff --no-color) && if [ -n "$d" ]; then echo "$c+$(printf '%s' "$d" | sha256sum | cut -c1-8)"; else echo "$c"; fi`

/** Switches the running dog (what rust_on.sh / vendor_on.sh did). Stops at the first failure. */
export async function switchNow(
    mode: BootMode,
    dog: Dog,
    ctrlmcuReplaced: boolean,
    out: (line: string) => void,
): Promise<number> {
    const run = async (board: BoardName, command: string, root = true) => {
        const result = await dog.exec(board, command, root)
        if (result.code !== 0) {
            throw new Error(`${board}: ${command}: ${result.stderr || result.stdout || `exit ${result.code}`}`)
        }
        return result.stdout.trim()
    }
    try {
        if (mode === "rust") {
            if (await runUp(dog)) {
                out("a dimos run is up: stop it first (dimos stop)")
                return 1
            }
            const safe = safeToStopLegs(await dog.robot(), await query(dog.exec))
            if (!safe.ok) {
                out(`not stopping rl_deploy: the dog isn't lying, sitting or docked (${safe.why})`)
                return 1
            }
            const revision = await run("GOS", REVISION, false)
            const staged = (await dog.exec("GOS", `cat ${STAGED_REVISION}`, false)).stdout.trim()
            if (revision !== staged) {
                out(`${DIMOS_CHECKOUT} changed since it was staged for the boards (m20tool setup-step gos/dimos-host-stage, then gos/dimos-host-sync)`)
                return 1
            }
            if ((await dog.exec("AOS", `ls ${POLICY_DIR}/*.onnx`, false)).code !== 0) {
                out(`no walking policies in AOS's ${POLICY_DIR} (m20tool setup-step aos/walking-policies)`)
                return 1
            }
            out(`dog: ${safe.why}`)
            // dev units that hold the cameras or tap the motor bus, on dogs that have them
            await run(
                "AOS",
                "systemctl stop m20-shadow-guard.service m20-shadow.service m20-camera.service 2>/dev/null; true",
            )
            for (const u of switchUnits(ctrlmcuReplaced)) {
                await run(u.board, `systemctl stop ${u.unit}`)
                out(`stopped ${u.board} ${u.unit}`)
                if (u.unit === "drdds-zenoh-bridge.service") {
                    // NOS's Host becomes the robot's :7447 router in the bridge's place
                    await run("NOS", "systemctl stop dimos-host.service; systemctl restart dimos-host-router.service")
                }
            }
            await run("AOS", "systemctl restart dimos-host.service")
            await run("GOS", "systemctl restart dimos-host.service")
            return await launchM20(dog, 120, out)
        }
        if (await runUp(dog)) {
            await run("GOS", `${DIMOS} stop`, false)
            out("dimos run stopped")
        }
        // the controller lets go of the motor bus as it stops
        const controller = () => dog.exec("AOS", "pgrep -x m20_controller_", false)
        for (let i = 0; i < 30 && (await controller()).code === 0; i++) {
            await dog.sleep(1)
        }
        const left = (await controller()).stdout.trim()
        if (left) {
            out("controller still up: SIGKILL")
            await run("AOS", `kill -9 ${left.split("\n").join(" ")}`)
        }
        for (const u of [...switchUnits(true)].reverse()) {
            if (u.unit === "drdds-zenoh-bridge.service") {
                await run("NOS", "systemctl stop dimos-host-router.service")
            }
            await run(u.board, `systemctl start ${u.unit}`)
            out(`started ${u.board} ${u.unit}`)
            if (u.unit === "drdds-zenoh-bridge.service") {
                await run("NOS", "systemctl start dimos-host.service")
            }
            if (u.unit === "rl_deploy.service") {
                for (let i = 0; i < 30 && (await dog.exec("AOS", "pgrep -x rl_deploy", false)).code !== 0; i++) {
                    await dog.sleep(1)
                }
            }
        }
        return 0
    } catch (error) {
        out(`FAILED: ${(error as Error).message}`)
        return 1
    }
}

/** Sets the next boot's mode on every board (with `now`, after switching the running dog), or prints it (dry run). */
export async function bootMode(
    mode: BootMode,
    dog: Dog,
    options: { dryRun: boolean; now?: boolean },
    out: (line: string) => void,
): Promise<number> {
    const ctrlmcuReplaced = mode === "rust" && await dimosRunsCtrlmcu(dog)
    if (mode === "rust") {
        out(
            ctrlmcuReplaced
                ? "ctrlmcu off too: dimos's M20CtrlMcu runs the fans, LEDs and lidar power"
                : "ctrlmcu kept: GOS's dimos checkout has no M20CtrlMcu (or the run args turn it off)",
        )
    }
    if (options.now && options.dryRun) {
        out(`--now would also switch the running dog to ${mode} mode`)
    } else if (options.now) {
        const code = await switchNow(mode, dog, ctrlmcuReplaced, out)
        if (code !== 0) {
            out("the next boot is unchanged")
            return code
        }
    }
    for (const board of ["GOS", "AOS", "NOS"] as const) {
        const script = bootScript(board, mode, ctrlmcuReplaced)
        if (options.dryRun) {
            out(`${board} (root):\n${script}\n`)
            continue
        }
        const result = await dog.exec(board, `bash -c ${quote(script)}`, true)
        if (result.code !== 0) {
            out(`${board}: FAILED (${result.code}): ${result.stderr || result.stdout}`)
            return 1
        }
        out(`${board}: boots in ${mode} mode`)
    }
    return 0
}

/** Desktop's dimos gateway, `exec`: exactly these args, launched as Desktop's own run */
export async function desktopExec(args: string[]): Promise<{ status: number; body: string } | null> {
    try {
        const response = await fetch(`${DESKTOP}/gateways/dimos/active/exec`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ args }),
            signal: AbortSignal.timeout(120_000),
        })
        return { status: response.status, body: await response.text() }
    } catch {
        return null
    }
}
