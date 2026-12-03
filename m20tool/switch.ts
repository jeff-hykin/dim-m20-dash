// m20tool rust_on / vendor_on: GOS's switch scripts (board_files/gos/switch) between the vendor stack and a rust `dimos run m20`, and their config.
import { AOS_IP, BOARD_PASSWORD_ENV, NOS_IP } from "./dog.ts"
import { GOS_LOCAL_ROUTER, STAGED_REVISION } from "./dimos_host.ts"
import { VENDOR_UNITS } from "./modes.ts"
import { POLICY_DIR } from "./policies.ts"

export const SWITCH_DIR = "/home/user/.local/share/m20tool/switch"
export const SWITCH_SCRIPTS = ["common.sh", "rust_on.sh", "vendor_on.sh"]
/** the user's own settings (MAP_FILE, more RUN_ARGS), written once from board_files/gos/switch/switch.conf */
export const SWITCH_CONF = "/home/user/.config/m20tool/switch.conf"
export const SWITCH_LOGS = "/home/user/.local/state/m20tool"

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

/** the vendor units rust_on stops (and vendor_on starts, reversed): rust_mode's, but ctrlmcu (fans, LEDs) keeps running */
export const SWITCH_UNITS = VENDOR_UNITS.filter((u) => u.unit !== "ctrlmcu.service")

const quote = (value: string) => `'${value.replaceAll("'", `'\\''`)}'`

/** config.sh, which common.sh sources: everything board- or setup-specific. `password`: the boards' (setup's
 * --board-password), which a rust_on / vendor_on --board-password overrides through M20_BOARD_PASSWORD */
export function switchConfig(checkout: string, password: string): string {
    return [
        "# written by m20tool setup (gos/rust-switch); your own settings go in USER_CONF",
        `CHECKOUT=${quote(checkout)}`,
        `STAGED_REVISION=${quote(STAGED_REVISION)}`,
        `POLICY_DIR=${quote(POLICY_DIR)}`,
        `ZENOH_ROUTER=${quote(GOS_LOCAL_ROUTER)}`,
        `USER_CONF=${quote(SWITCH_CONF)}`,
        `LOG_DIR=${quote(SWITCH_LOGS)}`,
        `AOS=${AOS_IP}; NOS=${NOS_IP}`,
        `PW=${quote(password)}`,
        `if [ -n "\${${BOARD_PASSWORD_ENV}:-}" ]; then PW=$${BOARD_PASSWORD_ENV}; fi`,
        `RUN_ARGS=(${RUST_RUN_ARGS.map(quote).join(" ")})`,
        "# vendor units in stop order (vendor_on starts them in reverse)",
        "UNITS=(",
        ...SWITCH_UNITS.map((u) => `    "${u.board} ${u.unit}"`),
        ")",
        "",
    ].join("\n")
}
