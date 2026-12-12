// m20tool boot_mode rust|vendor [--now]: which stack the dog runs.
//
// Without --now it sets only the NEXT boot, nothing started or stopped (a standing robot keeps rl_deploy). rust: the
// vendor units below disabled (not masked, so a later `--now vendor` can start them), NOS's Host as the robot's :7447
// router, AOS's start.service (PTP, Wi-Fi, eth2, log cleanup) without its RTSP camera server (it holds /dev/video0 and
// /dev/video2), and GOS's m20-run.service enabled, which keeps the m20 blueprint up (the run charges the dog: the
// controller enables charging only while m20 runs). ctrlmcu (fans, LEDs, lidar power) goes too once GOS's dimos
// checkout runs M20CtrlMcu in its place; with an older checkout it stays.
//
// --now also switches the running dog: rust stops the vendor units (only while the dog is down or docked), swaps NOS's
// Host to the router, restarts the Hosts and starts m20-run.service; vendor stops it and starts the vendor units.
//
// m20-run.service is the one owner of the m20 run: `m20tool m20_run` in the foreground, restarted whenever it ends.
// A run someone else starts (Desktop, a shell) makes it step aside until that run ends, so two runs never share the
// hardware; `m20tool launch_m20` restarts the service (new run args) instead of launching a second run.
import { POLICY_DIR } from "./policies.ts"
import { BOARD_BIN } from "./dog.ts"
import { DIMOS_CHECKOUT, GOS_LOCAL_ROUTER, STAGED_REVISION } from "./dimos_host.ts"
import { type BoardName, type Exec, query, type RobotState, safeToStopLegs, VENDOR_UNITS } from "./modes.ts"

export type BootMode = "rust" | "vendor"

/** `dimos run m20`'s args for rust mode: the controller owns the bus and walks, the IMU read off the UART */
export const RUST_RUN_ARGS = [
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
const M20_BLUEPRINT = `${DIMOS_CHECKOUT}/dimos/robot/deeprobotics/m20/blueprints/m20.py` // dimos-yaml-check: ignore (a file in the robot's dimos checkout, read by m20tool on the robot, not a gateway call)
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
/** the old boot launch (m20tool launch_m20 through Desktop, once); m20-run.service replaces it */
export const AUTOSTART_UNIT = "/etc/systemd/system/m20-autostart.service"
const DIMOS = `${DIMOS_CHECKOUT}/.venv/bin/dimos`
export const M20_RUN = "m20-run.service"
export const M20_RUN_UNIT = `/etc/systemd/system/${M20_RUN}`

export const M20_RUN_UNIT_TEXT = `[Unit]
Description=The m20 blueprint, always up (the dock charges only while its M20Controller runs): m20tool m20_run
After=network-online.target dimos-host.service
Wants=network-online.target dimos-host.service
StartLimitIntervalSec=0

[Service]
User=user
Environment=PATH=/home/user/.local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
Environment=PYTHONUNBUFFERED=1
ExecStart=${BOARD_BIN} m20_run
Restart=always
RestartSec=10
# zenoh shared memory locks every same-host peer's segments: under systemd's 64 KiB default the run's root silently
# dropped every big message from the router (list_streams replies) and leaked a mapping each time until it could not
# start a thread; dimos turns shared memory off under any finite limit, this keeps it on (as dimos-host.service has it)
LimitMEMLOCK=infinity
# SIGTERM to m20tool only (it hands it to dimos run, which stops every fragment); the rest after TimeoutStopSec
KillMode=mixed
TimeoutStopSec=60

[Install]
WantedBy=multi-user.target
`

const quote = (value: string) => `'${value.replaceAll("'", `'\\''`)}'`
/** root, on GOS: m20-run.service's unit file written, systemd told; nothing enabled or started */
const installM20Run = `printf '%s' ${quote(M20_RUN_UNIT_TEXT)} > ${M20_RUN_UNIT}; systemctl daemon-reload`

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
                ? `${installM20Run}; if [ -e ${AUTOSTART_UNIT} ]; then systemctl disable -q m20-autostart.service; rm -f ${AUTOSTART_UNIT}; fi; systemctl enable -q ${M20_RUN}`
                : `for u in ${M20_RUN} m20-autostart.service; do if [ -n "$(systemctl list-unit-files --no-legend $u)" ]; then systemctl disable -q $u; fi; done`,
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

/** what launch_m20 and --now need from the dog (fakes in the tests) */
export type Dog = {
    exec: Exec
    robot: () => Promise<RobotState>
    sleep: (seconds: number) => Promise<void>
    readRunArgs: () => string | null
}

const runUp = async (dog: Dog) =>
    (await dog.exec("GOS", `${DIMOS} status 2>/dev/null`, false)).stdout.includes("Run ID")

/** the line dimos run prints once every fragment is placed */
export const RUNNING_LINE = "Running; Ctrl-C stops every fragment"
/** m20_run_watch.py's exit code once a Host or fragment of the run is gone */
const WATCH_LOST = 3
/** what m20_run prints while another run is up */
export const STEPPING_ASIDE = "m20_run: another dimos run is up, stepping aside"

/** `systemctl show` of m20-run.service, as fields */
async function service(dog: Dog): Promise<Record<string, string>> {
    const shown = await dog.exec(
        "GOS",
        `systemctl show -p LoadState,ActiveState,SubState,MainPID,InvocationID ${M20_RUN}`,
        false,
    )
    return Object.fromEntries(
        shown.stdout.split("\n").filter((l) => l.includes("=")).map((l) => [
            l.slice(0, l.indexOf("=")),
            l.slice(l.indexOf("=") + 1).trim(),
        ]),
    )
}

/** The m20 run under m20-run.service: restarts it (so it reads the run args again) and waits until every fragment is
 * placed, printing what m20_run said (args dropped for this checkout); a run m20-run.service didn't start is left
 * alone (the service steps aside for it). Fails loudly, with the run's last lines, if the run ends or `waitSeconds`
 * passes first. */
export async function launchM20(dog: Dog, waitSeconds: number, out: (line: string) => void): Promise<number> {
    const before = await service(dog)
    if (before.LoadState !== "loaded") {
        out(`not launched: ${M20_RUN} isn't installed on GOS (m20tool setup-step gos/m20-run)`)
        return 1
    }
    const status = (await dog.exec("GOS", `${DIMOS} status 2>/dev/null`, false)).stdout
    const pid = status.match(/PID:\s+(\d+)/)?.[1]
    if (pid) {
        const parent = (await dog.exec("GOS", `ps -o ppid= -p ${pid}`, false)).stdout.trim()
        if (parent !== before.MainPID) {
            const id = status.match(/Run ID:\s+(\S+)/)?.[1] ?? "?"
            out(`a dimos run ${M20_RUN} didn't start is up (${id}, pid ${pid}): not launching another; ${M20_RUN} starts m20 once it ends`)
            return 0
        }
    }
    const restarted = await dog.exec("GOS", `systemctl restart ${M20_RUN}`, true)
    if (restarted.code !== 0) {
        out(`not launched: systemctl restart ${M20_RUN}: ${restarted.stderr || restarted.stdout}`)
        return 1
    }
    const invocation = (await service(dog)).InvocationID
    const journal = async () =>
        (await dog.exec(
            "GOS",
            `journalctl -u ${M20_RUN} _SYSTEMD_INVOCATION_ID=${invocation} -o cat --no-pager`,
            true,
        )).stdout.split("\n")
    const tail = (lines: string[]) => lines.slice(-40).forEach((line) => out(`  ${line}`))
    let said = 0
    for (let waited = 0;; waited += 5) {
        const now = await service(dog)
        const lines = await journal()
        const dropped = lines.filter((l) => l.startsWith("m20_run: dropped"))
        dropped.slice(said).forEach((l) => out(l))
        said = dropped.length
        if (now.InvocationID !== invocation || now.ActiveState !== "active") {
            out(`not launched: the run ended (${M20_RUN}: ${now.ActiveState}/${now.SubState}, it tries again); its last lines:`)
            tail(lines)
            return 1
        }
        if (lines.some((l) => l.includes(RUNNING_LINE))) {
            out(`launched: m20 runs under ${M20_RUN} (journalctl -u ${M20_RUN} -f)`)
            return 0
        }
        if (lines.some((l) => l.startsWith(STEPPING_ASIDE))) {
            out(lines.filter((l) => l.startsWith(STEPPING_ASIDE)).at(-1)!)
            return 0
        }
        if (waited >= waitSeconds) {
            out(`not launched within ${waitSeconds} s (${M20_RUN} keeps trying); its last lines:`)
            tail(lines)
            return 1
        }
        await dog.sleep(5)
    }
}

/** one `dimos run` option with its value, if it takes the next word */
type RunArg = { flag: string; words: string[] }
export function groupArgs(args: string[]): RunArg[] {
    const grouped: RunArg[] = []
    for (let i = 0; i < args.length; i++) {
        const word = args[i]
        const next = args[i + 1]
        if (word.startsWith("--") && !word.includes("=") && next !== undefined && !next.startsWith("--")) {
            grouped.push({ flag: word, words: [word, next] })
            i++
        } else {
            grouped.push({ flag: word.split("=")[0], words: [word] })
        }
    }
    return grouped
}
const choiceName = (arg: RunArg) =>
    arg.flag === "--choice" ? (arg.words[1] ?? arg.words[0].slice("--choice=".length)).split("=")[0] : null
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/** `args` without what this checkout's m20 doesn't have: the choices `dimos run m20 ... --help` rejects, then options
 * of modules its help doesn't list (a dropped choice's own module). `help` runs that help (stdout and stderr). Any
 * other error stops it (`error`). */
export async function checkedRunArgs(
    args: string[],
    help: (args: string[]) => Promise<string>,
): Promise<{ args: string[]; dropped: string[]; error?: string }> {
    let kept = groupArgs(args)
    const dropped: string[] = []
    const words = () => kept.flatMap((a) => a.words)
    for (;;) {
        const text = await help(words())
        const error = text.match(/^Error: (.*)$/m)?.[1]
        const unknown = text.match(/Error: Unknown or inactive choices: (.+)/)?.[1].split(",").map((n) => n.trim())
        const invalid = text.match(/Invalid option '.*?' for choice '(.+?)'/)?.[1]
        const bad = unknown ?? (invalid ? [invalid] : [])
        const before = kept.length
        kept = kept.filter((arg) => {
            if (!bad.includes(choiceName(arg) ?? "")) {
                return true
            }
            dropped.push(`\`${arg.words.join(" ")}\`: ${error}`)
            return false
        })
        if (kept.length < before) {
            continue
        }
        if (error) {
            return { args: words(), dropped, error }
        }
        kept = kept.filter((arg) => {
            if (arg.flag === "--choice" || !arg.flag.slice(2).includes(".")) {
                return true
            }
            if (new RegExp(`(^|[\\s,])${escapeRegex(arg.flag)}(\\s|,|$)`, "m").test(text)) {
                return true
            }
            dropped.push(`\`${arg.words.join(" ")}\`: m20 has no ${arg.flag} with these choices`)
            return false
        })
        return { args: words(), dropped }
    }
}

const REGISTRY = `${Deno.env.get("HOME") ?? "/home/user"}/.local/state/dimos/runs`
/** the dimos runs up on this board: dimos's run registry, entries whose process is alive */
function liveRuns(): { id: string; pid: number }[] {
    const runs: { id: string; pid: number }[] = []
    try {
        for (const entry of Deno.readDirSync(REGISTRY)) {
            if (!entry.name.endsWith(".json")) {
                continue
            }
            try {
                const run = JSON.parse(Deno.readTextFileSync(`${REGISTRY}/${entry.name}`))
                Deno.statSync(`/proc/${run.pid}`)
                runs.push({ id: run.run_id, pid: run.pid })
            } catch {
                // gone, or being written
            }
        }
    } catch {
        // no registry yet
    }
    return runs
}

const sleep = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000))
const output = async (argv: string[]) => {
    const result = await new Deno.Command(argv[0], {
        args: argv.slice(1),
        cwd: DIMOS_CHECKOUT,
        stdin: "null",
        stdout: "piped",
        stderr: "piped",
    }).output()
    const text = new TextDecoder()
    return `${text.decode(result.stdout)}\n${text.decode(result.stderr)}`.trim()
}

/** What m20-run.service runs on GOS, in the foreground: waits while another dimos run is up, checks the three Hosts
 * are up on the checkout's commit, drops the run args this checkout lacks, then `dimos run m20` until it ends (SIGTERM
 * goes to it). Any end is systemd's cue to start it again. */
export async function m20Run(readRunArgs: () => string | null, out: (line: string) => void): Promise<number> {
    let aside = ""
    for (let up = liveRuns(); up.length; up = liveRuns()) {
        const which = up.map((r) => `${r.id} (pid ${r.pid})`).join(", ")
        if (which !== aside) {
            out(`${STEPPING_ASIDE}: ${which}; m20 starts once it ends`)
            aside = which
        }
        await sleep(5)
    }
    const commit = (await output(["git", "-C", DIMOS_CHECKOUT, "rev-parse", "--short=10", "HEAD"])).trim()
    const hosts = parseHosts(
        await output(["env", `ZENOH_CONNECT=${GOS_LOCAL_ROUTER}`, "timeout", "20", DIMOS, "host", "ls"]),
    )
    const missing = ["gos", "aos", "nos"].filter((h) => hosts.get(h) !== commit)
    if (missing.length) {
        out(`m20_run: Hosts not up on ${commit}: ${missing.map((h) => `${h} (${hosts.get(h) || "none"})`).join(", ")}`)
        return 1
    }
    const checked = await checkedRunArgs(
        runArgs(readRunArgs()),
        (args) => output([DIMOS, "run", "m20", ...args, "--help"]),
    )
    checked.dropped.forEach((why) => out(`m20_run: dropped ${why}`))
    if (checked.error) {
        out(`m20_run: not starting, dimos run m20 ${checked.args.join(" ")}: ${checked.error}`)
        return 1
    }
    if (liveRuns().length) {
        // started meanwhile: the next start steps aside for it
        return 0
    }
    out(`m20_run: dimos run m20 ${checked.args.join(" ")}`)
    const child = new Deno.Command(DIMOS, {
        args: ["run", "m20", ...checked.args],
        cwd: DIMOS_CHECKOUT,
        stdin: "null",
        stdout: "piped",
    }).spawn()
    let ended = false
    let lostFragment = false
    let watcher: Deno.ChildProcess | null = null
    const stop = (signal: Deno.Signal = "SIGTERM") => {
        try {
            child.kill(signal)
        } catch {
            // already gone
        }
    }
    const stopForGood = async (why: string) => {
        out(`m20_run: ${why}: stopping the run`)
        stop()
        await sleep(30)
        if (!ended) {
            stop("SIGKILL")
        }
    }
    Deno.addSignalListener("SIGTERM", () => stop())
    Deno.addSignalListener("SIGINT", () => stop())
    // once every fragment is placed: watch the Hosts that hold them (m20_run_watch.py), so a Host that reboots or
    // restarts ends this run and systemd starts a whole one again
    const watch = async () => {
        // dimos run saves its registry entry just after it prints the line
        let run = liveRuns().find((r) => r.pid === child.pid)
        for (let i = 0; !run && !ended && i < 30; i++) {
            await sleep(1)
            run = liveRuns().find((r) => r.pid === child.pid)
        }
        if (ended) {
            return
        }
        if (!run) {
            out("m20_run: the run isn't in dimos's registry: not watching its Hosts")
            return
        }
        watcher = new Deno.Command(`${DIMOS_CHECKOUT}/.venv/bin/python`, {
            args: [
                "-c",
                Deno.readTextFileSync(new URL("./board_files/gos/m20_run_watch.py", import.meta.url)),
                run.id,
                GOS_LOCAL_ROUTER,
            ],
            cwd: DIMOS_CHECKOUT,
            stdin: "null",
        }).spawn()
        const status = await watcher.status
        if (ended) {
            return
        }
        if (status.code === WATCH_LOST) {
            lostFragment = true
            await stopForGood("a fragment of the run is gone")
        } else {
            out(`m20_run: the Host watch ended (exit ${status.code}): the run goes on unwatched`)
        }
    }
    const forward = (async () => {
        const encoder = new TextEncoder()
        let rest = ""
        for await (const chunk of child.stdout.pipeThrough(new TextDecoderStream())) {
            await Deno.stdout.write(encoder.encode(chunk))
            const lines = (rest + chunk).split("\n")
            rest = lines.pop()!
            if (!watcher && lines.some((line) => line.includes(RUNNING_LINE))) {
                watch()
            }
        }
    })() // a failed launch can leave dimos run's process up after it left the registry: stop it so a fresh one starts
    ;(async () => {
        let listed = false
        while (!ended) {
            await sleep(10)
            const now = liveRuns().some((r) => r.pid === child.pid)
            if (now) {
                listed = true
            } else if (listed && !ended) {
                await stopForGood("the run left dimos's registry but its process stays up (a failed launch)")
                return
            }
        }
    })()
    const status = await child.status
    ended = true
    await forward.catch(() => {})
    try {
        ;(watcher as Deno.ChildProcess | null)?.kill("SIGTERM")
    } catch {
        // already gone
    }
    out(`m20_run: dimos run ended (exit ${status.code}${status.signal ? `, ${status.signal}` : ""})`)
    return status.success && !lostFragment ? 0 : 1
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
            await run("GOS", installM20Run)
            return await launchM20(dog, 300, out)
        }
        // m20-run.service would start m20 again beside rl_deploy
        await run(
            "GOS",
            `if [ -n "$(systemctl list-unit-files --no-legend ${M20_RUN})" ]; then systemctl stop ${M20_RUN}; fi`,
        )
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
