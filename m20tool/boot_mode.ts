// m20tool boot_mode rust|vendor: what the dog comes up in at its NEXT boot, with nothing started or stopped now (a
// standing robot keeps rl_deploy). rust = the state rust_on leaves: the vendor units rust_on stops disabled (not
// masked, so vendor_on can still start them live), plus the vendor's log-only rte_checker / serial-logger, NOS's Host as
// the robot's :7447 router, and AOS's start.service (PTP, Wi-Fi, eth2, log cleanup) without its RTSP camera server,
// which holds /dev/video0 and /dev/video2. ctrlmcu (fans, LEDs, lidar power) stays until dimos's M20CtrlMcu replaces it.
import { SWITCH_UNITS } from "./switch.ts"
import type { BoardName, Exec } from "./modes.ts"

export type BootMode = "rust" | "vendor"

/** vendor processes that aren't in rust_on's list but run no robot code: logs only */
const LOG_ONLY: { board: BoardName; unit: string }[] = [
    { board: "GOS", unit: "rte_checker.service" },
    { board: "AOS", unit: "rte_checker.service" },
    { board: "NOS", unit: "rte_checker.service" },
    { board: "AOS", unit: "serial-logger.service" },
]
export const BOOT_START_SCRIPT = "/usr/local/lib/m20tool/start_without_rtsp.sh"
export const BOOT_START_DROPIN = "/etc/systemd/system/start.service.d/no-rtsp.conf"
export const BOOT_BACKUP = "/etc/systemd/system.before-boot-mode.tar.gz"

/** The root script for one board: idempotent; enable / disable and files only, then a daemon-reload. */
export function bootScript(board: BoardName, mode: BootMode): string {
    const units = [...SWITCH_UNITS, ...LOG_ONLY].filter((u) => u.board === board).map((u) => u.unit)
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
    lines.push("systemctl daemon-reload")
    return lines.join("\n")
}

/** Writes the next boot's mode on every board (or prints the scripts in a dry run). */
export async function bootMode(
    mode: BootMode,
    exec: Exec,
    options: { dryRun: boolean },
    out: (line: string) => void,
): Promise<number> {
    for (const board of ["GOS", "AOS", "NOS"] as const) {
        const script = bootScript(board, mode)
        const command = `bash -c '${script.replaceAll("'", "'\\''")}'`
        if (options.dryRun) {
            out(`${board} (root):\n${script}\n`)
            continue
        }
        const result = await exec(board, command, true)
        if (result.code !== 0) {
            out(`${board}: FAILED (${result.code}): ${result.stderr || result.stdout}`)
            return 1
        }
        out(`${board}: boots in ${mode} mode`)
    }
    return 0
}
