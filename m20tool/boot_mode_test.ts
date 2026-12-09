// boot_mode: without --now the next boot only (no start / stop / restart / mask, so a standing robot keeps rl_deploy
// and --now vendor can still start every unit); --now against a fake dog (refuses to stop rl_deploy while it stands,
// stop / start orders, NOS's router swap); launch_m20 waits for the three Hosts, launches once through Desktop.
import { assert, assertEquals, assertStringIncludes } from "@std/assert"
import { bootMode, bootScript, type Dog, launchM20, parseHosts, runArgs, RUST_RUN_ARGS } from "./boot_mode.ts"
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

Deno.test("rust boot: vendor units off, start.service kept, NOS router, AOS cameras free, GOS autostart", () => {
    const aos = bootScript("AOS", "rust", false)
    assert(aos.includes("rl_deploy.service") && aos.includes("basic_server.service"))
    assert(!aos.includes("ctrlmcu"), "ctrlmcu (fans, LEDs, lidar power) stays without dimos's M20CtrlMcu")
    assert(bootScript("AOS", "rust", true).includes("ctrlmcu.service"), "off once dimos runs M20CtrlMcu")
    assert(aos.includes("grep -v -e 'rtsp_service/start_server.sh'") && aos.includes("ExecStart="))
    const nos = bootScript("NOS", "rust", false)
    assert(nos.includes("drdds-zenoh-bridge.service") && nos.includes("charge_manager.service"))
    assert(nos.includes("systemctl disable -q dimos-host.service; systemctl enable -q dimos-host-router.service"))
    const gos = bootScript("GOS", "rust", false)
    assert(gos.includes("encryption_node.service") && gos.includes("systemctl enable -q m20-autostart.service"))
    assertStringIncludes(gos, "ExecStart=/usr/local/bin/m20tool launch_m20 --wait")
})

Deno.test("vendor boot: everything enabled again, the drop-in removed, NOS's :7448 Host back, no autostart", () => {
    assert(bootScript("AOS", "vendor", false).includes("ctrlmcu.service"), "ctrlmcu enabled again")
    assert(bootScript("AOS", "vendor", false).includes("systemctl enable -q $u"))
    assert(bootScript("AOS", "vendor", false).includes("rm -f /etc/systemd/system/start.service.d/no-rtsp.conf"))
    assert(
        bootScript("NOS", "vendor", false).includes(
            "systemctl disable -q dimos-host-router.service; systemctl enable -q dimos-host.service",
        ),
    )
    assert(bootScript("GOS", "vendor", false).includes("systemctl disable -q m20-autostart.service"))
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

/** a fake dog: `up` = Hosts listed, `running` = a dimos run, `robot` = basic_server's answer */
function fakeDog(
    state: { up: string[]; running: boolean; robot: RobotState; desktop: number | null; ctrlmcu?: boolean },
    runArgsFile = "--m20controller.allow-gains=true\n",
) {
    const log: string[] = []
    const launched: string[][] = []
    const dog: Dog = {
        exec: (board, command, root) => {
            const ok = (stdout = "") => Promise.resolve({ code: 0, stdout, stderr: "" })
            if (command.includes("rev-parse --short=10")) return ok("abcdef1234")
            if (command.startsWith("grep -q M20CtrlMcu")) {
                return Promise.resolve({ code: state.ctrlmcu ? 0 : 1, stdout: "", stderr: "" })
            }
            if (command.includes("rev-parse HEAD")) return ok("full")
            if (command.startsWith("cat ")) return ok("full")
            if (command.endsWith(" status 2>/dev/null")) return ok(state.running ? "  Run ID: x" : "")
            if (command.includes("host ls")) return ok(state.up.map((h) => `${h}  t  a  abcdef1234`).join("\n"))
            if (command.startsWith("for u in ")) {
                const names = command.slice("for u in ".length, command.indexOf(";")).split(" ")
                return ok(names.map((n) => `unit|${n}|enabled|active`).join("\n"))
            }
            if (command.startsWith("pgrep")) return Promise.resolve({ code: 1, stdout: "", stderr: "" })
            if (command.endsWith(" stop")) state.running = false
            log.push(`${board}${root ? "#" : "$"} ${command}`)
            return ok()
        },
        robot: () => Promise.resolve(state.robot),
        desktopExec: (args) => {
            if (state.desktop === null) return Promise.resolve(null)
            launched.push(args)
            return Promise.resolve({ status: state.desktop, body: "" })
        },
        sleep: () => {
            state.up = ["gos", "aos", "nos"]
            return Promise.resolve()
        },
        readRunArgs: () => runArgsFile,
    }
    return { dog, log, launched }
}

const SITTING: RobotState = { motion: 4, charge: 0 }
const STANDING: RobotState = { motion: 17, charge: 0 }

Deno.test("launch_m20: waits for all three Hosts, then one launch through Desktop with the file's args", async () => {
    const { dog, launched } = fakeDog({ up: ["gos"], running: false, robot: SITTING, desktop: 200 })
    assertEquals(await launchM20(dog, 30, () => {}), 0)
    assertEquals(launched, [["m20", ...RUST_RUN_ARGS, "--m20controller.allow-gains=true"]])
})

Deno.test("launch_m20: a run already up launches nothing; Desktop silent past the wait fails", async () => {
    const up = fakeDog({ up: ["gos", "aos", "nos"], running: true, robot: SITTING, desktop: 200 })
    assertEquals(await launchM20(up.dog, 30, () => {}), 0)
    assertEquals(up.launched, [])
    const lines: string[] = []
    const silent = fakeDog({ up: ["gos", "aos", "nos"], running: false, robot: SITTING, desktop: null })
    assertEquals(await launchM20(silent.dog, 10, (l) => lines.push(l)), 1)
    assertStringIncludes(lines.join("\n"), "doesn't answer")
})

Deno.test("--now rust refuses while the dog stands: nothing stopped, the next boot unchanged", async () => {
    const { dog, log } = fakeDog({ up: ["gos", "aos", "nos"], running: false, robot: STANDING, desktop: 200 })
    const lines: string[] = []
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, (l) => lines.push(l)), 1)
    assertEquals(log, [])
    assertStringIncludes(lines.join("\n"), "not stopping rl_deploy")
})

Deno.test("--now rust: legs first, the bridge then NOS's router, Hosts restarted, m20 launched, then the boot set", async () => {
    const { dog, log, launched } = fakeDog({ up: ["gos", "aos", "nos"], running: false, robot: SITTING, desktop: 200 })
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, () => {}), 0)
    const at = (text: string) => log.findIndex((l) => l.includes(text))
    assert(at("stop charge_manager") < at("stop rl_deploy"))
    assert(at("stop rl_deploy") < at("stop drdds-zenoh-bridge"))
    assert(at("stop drdds-zenoh-bridge") < at("restart dimos-host-router"))
    assert(at("restart dimos-host-router") < at("AOS# systemctl restart dimos-host.service"))
    assert(!log.some((l) => l.includes("ctrlmcu")))
    assertEquals(launched.length, 1)
    assert(at("systemctl restart dimos-host.service") < at("m20-autostart"))
})

Deno.test("--now vendor: the run stopped, units started in reverse, NOS's :7448 Host back after the bridge", async () => {
    const { dog, log } = fakeDog({ up: [], running: true, robot: null, desktop: 200 })
    assertEquals(await bootMode("vendor", dog, { dryRun: false, now: true }, () => {}), 0)
    const at = (text: string) => log.findIndex((l) => l.includes(text))
    assert(at(" stop") === 0, "the run stops first")
    assert(at("stop dimos-host-router") < at("start drdds-zenoh-bridge"))
    assert(at("start drdds-zenoh-bridge") < at("start dimos-host.service"))
    assert(at("start drdds-zenoh-bridge") < at("start rl_deploy"))
    assert(at("start rl_deploy") < at("start charge_manager"))
})

Deno.test("dry run: prints, runs nothing, --now included", async () => {
    const { dog, log } = fakeDog({ up: [], running: false, robot: STANDING, desktop: 200 })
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
        desktop: 200,
        ctrlmcu: true,
    })
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, () => {}), 0)
    const at = (text: string) => log.findIndex((l) => l.includes(text))
    assert(at("stop gps_node") < at("AOS# systemctl stop ctrlmcu.service"))
    assert(at("AOS# systemctl stop ctrlmcu.service") < at("AOS# systemctl restart dimos-host.service"))
    assert(log.some((l) => l.startsWith("AOS#") && l.includes("ctrlmcu.service") && l.includes("disable")))
})

Deno.test("the run args turning M20CtrlMcu off keep ctrlmcu", async () => {
    const { dog, log } = fakeDog(
        { up: ["gos", "aos", "nos"], running: false, robot: SITTING, desktop: 200, ctrlmcu: true },
        "--choice\nM20CtrlMcu=off\n",
    )
    assertEquals(await bootMode("rust", dog, { dryRun: false, now: true }, () => {}), 0)
    assert(!log.some((l) => l.includes("ctrlmcu")))
})

Deno.test("--now vendor starts ctrlmcu again", async () => {
    const { dog, log } = fakeDog({ up: [], running: true, robot: null, desktop: 200 })
    assertEquals(await bootMode("vendor", dog, { dryRun: false, now: true }, () => {}), 0)
    assert(log.some((l) => l === "AOS# systemctl start ctrlmcu.service"))
})
