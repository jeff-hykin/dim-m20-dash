// boot_mode: next boot only (no start / stop / restart / mask, so a standing robot keeps rl_deploy and vendor_on can
// still start every unit), NOS's router swap, AOS's start.service without the RTSP camera server; each script parses.
import { assert, assertEquals } from "@std/assert"
import { bootMode, bootScript } from "./boot_mode.ts"

const boards = ["GOS", "AOS", "NOS"] as const

Deno.test("boot_mode never starts, stops, restarts or masks anything", () => {
    for (const board of boards) {
        for (const mode of ["rust", "vendor"] as const) {
            const script = bootScript(board, mode)
            for (const word of ["start", "stop", "restart", "mask", "kill", "reboot"]) {
                assert(!new RegExp(`systemctl (-q )?${word}\\b`).test(script), `${board} ${mode}: systemctl ${word}`)
            }
            const parsed = new Deno.Command("bash", { args: ["-n", "-c", script] }).outputSync()
            assertEquals(parsed.code, 0, `${board} ${mode} doesn't parse`)
        }
    }
})

Deno.test("rust: the vendor units off at boot, ctrlmcu and start.service kept, NOS router on, AOS cameras free", () => {
    const aos = bootScript("AOS", "rust")
    assert(
        aos.includes("systemctl disable -q $u") && aos.includes("rl_deploy.service") &&
            aos.includes("basic_server.service"),
    )
    assert(!aos.includes("ctrlmcu"), "ctrlmcu (fans, LEDs, lidar power) stays")
    assert(!/start\.service( |$)/m.test(aos.split("\n")[2]), "start.service (PTP, Wi-Fi, eth2) stays enabled")
    assert(aos.includes("grep -v -e 'rtsp_service/start_server.sh'") && aos.includes("ExecStart="))
    const nos = bootScript("NOS", "rust")
    assert(nos.includes("drdds-zenoh-bridge.service") && nos.includes("charge_manager.service"))
    assert(nos.includes("systemctl disable -q dimos-host.service; systemctl enable -q dimos-host-router.service"))
    assert(bootScript("GOS", "rust").includes("encryption_node.service"))
})

Deno.test("vendor: everything enabled again, the drop-in removed, NOS's :7448 Host back", () => {
    assert(bootScript("AOS", "vendor").includes("systemctl enable -q $u"))
    assert(bootScript("AOS", "vendor").includes("rm -f /etc/systemd/system/start.service.d/no-rtsp.conf"))
    assert(
        bootScript("NOS", "vendor").includes(
            "systemctl disable -q dimos-host-router.service; systemctl enable -q dimos-host.service",
        ),
    )
})

Deno.test("each board runs its script as root; a dry run runs nothing", async () => {
    const ran: string[] = []
    const exec = (board: string, command: string, root: boolean) => {
        assert(root)
        ran.push(board)
        return Promise.resolve({ code: 0, stdout: "", stderr: "" })
    }
    assertEquals(await bootMode("rust", exec, { dryRun: true }, () => {}), 0)
    assertEquals(ran, [])
    assertEquals(await bootMode("rust", exec, { dryRun: false }, () => {}), 0)
    assertEquals(ran, ["GOS", "AOS", "NOS"])
})
