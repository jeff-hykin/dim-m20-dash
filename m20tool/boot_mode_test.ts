// boot_mode: without --now the next boot only (no start / stop / restart / mask, so a standing robot keeps rl_deploy
// and --now vendor can still start every unit); --now against a fake dog (refuses to stop rl_deploy while it stands,
// stop / start orders, NOS's router swap); launch_m20 restarts m20-run.service and waits for the run; the run args
// drop what the checkout's m20 lacks.
import { assert, assertEquals, assertStringIncludes } from "@std/assert"
import {
    bootMode,
    bootScript,
    checkedRunArgs,
    type Dog,
    launchM20,
    M20_RUN_UNIT_TEXT,
    parseHosts,
    runArgs,
    RUNNING_LINE,
    RUST_RUN_ARGS,
} from "./boot_mode.ts"
import type { RobotState } from "./modes.ts"

const boards = ["GOS", "AOS", "NOS"] as const

Deno.test("boot_mode never starts, stops, restarts or masks anything; each script parses", () => {
    for (const board of boards) {
        for (const mode of ["rust", "vendor"] as const) {
            const script = bootScript(board, mode, true)
            for (const word of ["start", "stop", "restart", "mask", "kill", "reboot"]) {
                assert(!new RegExp(`systemctl (-q )?${word}\\b`).test(script), `${board} ${mode}: systemctl ${word}`)
            }
            const parsed = new Deno.Command("bash", { args: ["-n", "-c", script] }).outputSync()
            assertEquals(parsed.code, 0, `${board} ${mode} doesn't parse`)
        }
    }
})

Deno.test("rust boot: vendor units off, start.service kept, NOS router, AOS cameras free, GOS m20-run", () => {
    const aos = bootScript("AOS", "rust", false)
    assert(aos.includes("rl_deploy.service") && aos.includes("basic_server.service"))
    assert(!aos.includes("ctrlmcu"), "ctrlmcu (fans, LEDs, lidar power) stays without dimos's M20CtrlMcu")
    assert(bootScript("AOS", "rust", true).includes("ctrlmcu.service"), "off once dimos runs M20CtrlMcu")
    assert(aos.includes("grep -v -e 'rtsp_service/start_server.sh'") && aos.includes("ExecStart="))
    const nos = bootScript("NOS", "rust", false)
    assert(nos.includes("drdds-zenoh-bridge.service") && nos.includes("charge_manager.service"))
    assert(nos.includes("systemctl disable -q dimos-host.service; systemctl enable -q dimos-host-router.service"))
    const gos = bootScript("GOS", "rust", false)
    assert(gos.includes("encryption_node.service") && gos.includes("systemctl enable -q m20-run.service"))
    assertStringIncludes(gos, "ExecStart=/usr/local/bin/m20tool m20_run")
    assertStringIncludes(gos, "Restart=always")
    assertStringIncludes(
        gos,
        "systemctl disable -q m20-autostart.service; rm -f /etc/systemd/system/m20-autostart.service",
    )
})

Deno.test("vendor boot: everything enabled again, the drop-in removed, NOS's :7448 Host back, no m20-run", () => {
    assert(bootScript("AOS", "vendor", false).includes("ctrlmcu.service"), "ctrlmcu enabled again")
    assert(bootScript("AOS", "vendor", false).includes("systemctl enable -q $u"))
    assert(bootScript("AOS", "vendor", false).includes("rm -f /etc/systemd/system/start.service.d/no-rtsp.conf"))
    assert(
        bootScript("NOS", "vendor", false).includes(
            "systemctl disable -q dimos-host-router.service; systemctl enable -q dimos-host.service",
        ),
    )
    assert(bootScript("GOS", "vendor", false).includes("for u in m20-run.service m20-autostart.service"))
})

Deno.test("run args: rust mode's, then the file's lines without comments or blanks", () => {
    assertEquals(runArgs(null), RUST_RUN_ARGS)
    assertEquals(runArgs("# premap\n--choice\nM20Relocalization=gsc\n\n--x=1\n"), [
        ...RUST_RUN_ARGS,
        "--choice",
        "M20Relocalization=gsc",
        "--x=1",
    ])
})

Deno.test("parseHosts: one row per Host with its revision, wrapped tag lines ignored", () => {
    const hosts = parseHosts(
        "NAME  TAGS  ADDRESSES  REVISION  RUNS\naos   arch=aarch64  tcp/127.0.0.1:7447  3226686741  x\n      board=aos camera\ngos   a  b  3226686741\n",
    )
    assertEquals([...hosts], [["aos", "3226686741"], ["gos", "3226686741"]])
})

/** a fake dog: `up` = Hosts listed, `running` = a dimos run (`mine` = m20-run.service's), `robot` = basic_server's
 * answer, `journal` = what the run prints after a restart, `ends` = the run ends right after the restart */
function fakeDog(
    state: {
        up: string[]
        running: boolean
        robot: RobotState
        mine?: boolean
        installed?: boolean
        journal?: string
        ends?: boolean
        ctrlmcu?: boolean
    },
    runArgsFile = "--m20controller.allow-gains=true\n",
) {
    const log: string[] = []
    let invocation = "a"
    const dog: Dog = {
        exec: (board, command, root) => {
            const ok = (stdout = "") => Promise.resolve({ code: 0, stdout, stderr: "" })
            if (command.includes("rev-parse --short=10")) return ok("abcdef1234")
            if (command.startsWith("grep -q M20CtrlMcu")) {
                return Promise.resolve({ code: state.ctrlmcu ? 0 : 1, stdout: "", stderr: "" })
            }
            if (command.includes("rev-parse HEAD")) return ok("full")
            if (command.startsWith("cat ")) return ok("full")
            if (command.endsWith(" status 2>/dev/null")) {
                return ok(state.running ? "  Run ID:    x-m20\n  PID:       77\n" : "")
            }
            if (command.startsWith("ps -o ppid=")) return ok(state.mine ? "42" : "1")
            if (command.startsWith("systemctl show")) {
                const active = state.ends && invocation === "b" ? "activating" : "active"
                return ok(
                    `LoadState=${
                        state.installed === false ? "not-found" : "loaded"
                    }\nActiveState=${active}\nSubState=running\nMainPID=42\nInvocationID=${invocation}`,
                )
            }
            if (command.startsWith("journalctl")) return ok(state.journal ?? "")
            if (command.includes("host ls")) return ok(state.up.map((h) => `${h}  t  a  abcdef1234`).join("\n"))
            if (command.startsWith("for u in ")) {
                const names = command.slice("for u in ".length, command.indexOf(";")).split(" ")
                return ok(names.map((n) => `unit|${n}|enabled|active`).join("\n"))
            }
            if (command.startsWith("pgrep")) return Promise.resolve({ code: 1, stdout: "", stderr: "" })
            if (command.endsWith(" stop")) state.running = false
            if (command === "systemctl restart m20-run.service") invocation = "b"
            log.push(`${board}${root ? "#" : "$"} ${command}`)
            return ok()
        },
        robot: () => Promise.resolve(state.robot),
        sleep: () => Promise.resolve(),
        readRunArgs: () => runArgsFile,
    }
    return { dog, log }
}

const SITTING: RobotState = { motion: 4, charge: 0 }
const STANDING: RobotState = { motion: 17, charge: 0 }

Deno.test("launch_m20: restarts m20-run.service, waits for the run, passes on the dropped args", async () => {
    const { dog, log } = fakeDog({
        up: [],
        running: false,
        robot: SITTING,
        journal: `m20_run: dropped \`--choice X=y\`: no X\n${RUNNING_LINE}`,
    })
    const lines: string[] = []
    assertEquals(await launchM20(dog, 30, (l) => lines.push(l)), 0)
    assert(log.includes("GOS# systemctl restart m20-run.service"))
    assertStringIncludes(lines.join("\n"), "dropped `--choice X=y`")
    assertStringIncludes(lines.join("\n"), "launched")
})

Deno.test("launch_m20: the service's own run is restarted; a run it didn't start is left alone", async () => {
    const mine = fakeDog({ up: [], running: true, mine: true, robot: SITTING, journal: RUNNING_LINE })
    assertEquals(await launchM20(mine.dog, 30, () => {}), 0)
    assert(mine.log.includes("GOS# systemctl restart m20-run.service"))
    const other = fakeDog({ up: [], running: true, mine: false, robot: SITTING })
    const lines: string[] = []
    assertEquals(await launchM20(other.dog, 30, (l) => lines.push(l)), 0)
    assertEquals(other.log, [])
    assertStringIncludes(lines.join("\n"), "not launching another")
})

Deno.test("launch_m20 fails loudly: no unit, the run ending, or no run within the wait", async () => {
    const lines: string[] = []
    const missing = fakeDog({ up: [], running: false, robot: SITTING, installed: false })
    assertEquals(await launchM20(missing.dog, 30, (l) => lines.push(l)), 1)
    assertStringIncludes(lines.join("\n"), "isn't installed")
    const ends = fakeDog({ up: [], running: false, robot: SITTING, ends: true, journal: "Error: Host gos failed" })
    assertEquals(await launchM20(ends.dog, 30, (l) => lines.push(l)), 1)
    assertStringIncludes(lines.join("\n"), "Error: Host gos failed")
    const slow = fakeDog({ up: [], running: false, robot: SITTING, journal: "Waiting for Hosts..." })
    assertEquals(await launchM20(slow.dog, 10, (l) => lines.push(l)), 1)
    assertStringIncludes(lines.join("\n"), "not launched within 10 s")
})

Deno.test("run args: choices the checkout lacks dropped, then options of modules it doesn't list", async () => {
    const helps: string[][] = []
    const help = (args: string[]) => {
        helps.push(args)
        if (args.includes("M20Relocalization=gsc")) {
            return Promise.resolve("Starting DimOS\nError: Unknown or inactive choices: M20Relocalization")
        }
        return Promise.resolve(
            "Blueprint configuration options:\n  --allow-gains, --m20controller.allow-gains <bool> (default: False)\n  --m20controller.policy-dir <str>",
        )
    }
    const checked = await checkedRunArgs([
        "--m20controller.policy-dir=/p",
        "--zenoh-connect",
        "tcp/127.0.0.1:7447",
        "--choice",
        "M20Orchestrator=off",
        "--choice",
        "M20Relocalization=gsc",
        "--gscpgo.premap-file=/x.mcap",
        "--m20controller.allow-gains",
        "true",
    ], help)
    assertEquals(checked.args, [
        "--m20controller.policy-dir=/p",
        "--zenoh-connect",
        "tcp/127.0.0.1:7447",
        "--choice",
        "M20Orchestrator=off",
        "--m20controller.allow-gains",
        "true",
    ])
    assertEquals(checked.dropped.length, 2)
    assertStringIncludes(checked.dropped[0], "Unknown or inactive choices: M20Relocalization")
    assertStringIncludes(checked.dropped[1], "--gscpgo.premap-file")
    assertEquals(checked.error, undefined)
    const required = await checkedRunArgs([], () => Promise.resolve("Error: Choice 'X' is required."))
    assertEquals(required.error, "Choice 'X' is required.")
})

Deno.test("--now rust refuses while the dog stands: nothing stopped, the next boot unchanged", async () => {
    const { dog, log } = fakeDog({ up: ["gos", "aos", "nos"], running: false, robot: STANDING })
    const lines: string[] = []
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, (l) => lines.push(l)), 1)
    assertEquals(log, [])
    assertStringIncludes(lines.join("\n"), "not stopping rl_deploy")
})

Deno.test("--now rust: legs first, the bridge then NOS's router, Hosts restarted, m20 launched, then the boot set", async () => {
    const { dog, log } = fakeDog({ up: ["gos", "aos", "nos"], running: false, robot: SITTING, journal: RUNNING_LINE })
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, () => {}), 0)
    const at = (text: string) => log.findIndex((l) => l.includes(text))
    assert(at("stop charge_manager") < at("stop rl_deploy"))
    assert(at("stop rl_deploy") < at("stop drdds-zenoh-bridge"))
    assert(at("stop drdds-zenoh-bridge") < at("restart dimos-host-router"))
    assert(at("restart dimos-host-router") < at("AOS# systemctl restart dimos-host.service"))
    assert(!log.some((l) => l.includes("ctrlmcu")))
    assert(at("GOS# systemctl restart dimos-host.service") < at("GOS# systemctl restart m20-run.service"))
    assert(at("m20-run.service") < at("GOS# systemctl restart m20-run.service"), "the unit is written first")
})

Deno.test("--now vendor: the run stopped, units started in reverse, NOS's :7448 Host back after the bridge", async () => {
    const { dog, log } = fakeDog({ up: [], running: true, robot: null })
    assertEquals(await bootMode("vendor", dog, { dryRun: false, now: true }, () => {}), 0)
    const at = (text: string) => log.findIndex((l) => l.includes(text))
    assert(at("systemctl stop m20-run.service") === 0, "m20-run.service stops first")
    assert(at("bin/dimos stop") === 1, "then the run")
    assert(at("stop dimos-host-router") < at("start drdds-zenoh-bridge"))
    assert(at("start drdds-zenoh-bridge") < at("start dimos-host.service"))
    assert(at("start drdds-zenoh-bridge") < at("start rl_deploy"))
    assert(at("start rl_deploy") < at("start charge_manager"))
})

Deno.test("dry run: prints, runs nothing, --now included", async () => {
    const { dog, log } = fakeDog({ up: [], running: false, robot: STANDING })
    const lines: string[] = []
    assertEquals(await bootMode("rust", dog, { dryRun: true, now: true }, (l) => lines.push(l)), 0)
    assertEquals(log, [])
    assertStringIncludes(lines.join("\n"), "--now would also switch")
})

Deno.test("--now rust with dimos's M20CtrlMcu: ctrlmcu stopped beside the drivers, and off at boot", async () => {
    const { dog, log } = fakeDog({
        up: ["gos", "aos", "nos"],
        running: false,
        robot: SITTING,
        ctrlmcu: true,
        journal: RUNNING_LINE,
    })
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, () => {}), 0)
    const at = (text: string) => log.findIndex((l) => l.includes(text))
    assert(at("stop gps_node") < at("AOS# systemctl stop ctrlmcu.service"))
    assert(at("AOS# systemctl stop ctrlmcu.service") < at("AOS# systemctl restart dimos-host.service"))
    assert(log.some((l) => l.startsWith("AOS#") && l.includes("ctrlmcu.service") && l.includes("disable")))
})

Deno.test("the run args turning M20CtrlMcu off keep ctrlmcu", async () => {
    const { dog, log } = fakeDog(
        { up: ["gos", "aos", "nos"], running: false, robot: SITTING, ctrlmcu: true, journal: RUNNING_LINE },
        "--choice\nM20CtrlMcu=off\n",
    )
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, () => {}), 0)
    assert(!log.some((l) => l.includes("ctrlmcu")))
})

Deno.test("--now vendor starts ctrlmcu again", async () => {
    const { dog, log } = fakeDog({ up: [], running: true, robot: null })
    assertEquals(await bootMode("vendor", dog, { dryRun: false, now: true }, () => {}), 0)
    assert(log.some((l) => l === "AOS# systemctl start ctrlmcu.service"))
})

Deno.test("m20-run.service lifts memlock, so dimos keeps zenoh shared memory on for the run's root", () => {
    assertStringIncludes(M20_RUN_UNIT_TEXT, "\nLimitMEMLOCK=infinity\n")
})
