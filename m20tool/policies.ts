// The M20 walking policies (15 ONNX models) the dimos M20 controller runs, kept in board_files/aos/policies.zip.
import { unzipSync } from "fflate"

/** where setup's aos/walking-policies step unpacks them on AOS, and what boot_mode rust passes as --m20controller.policy-dir */
export const POLICY_DIR = "/var/opt/robot/data/m20_policies"
/** the zip, under board_files/ (so it ships inside m20tool) */
export const POLICIES_ZIP = "aos/policies.zip"

/** each model in the zip: its file name and bytes, sorted by name */
export function policies(): { file: string; bytes: Uint8Array }[] {
    return Object.entries(unzipSync(Deno.readFileSync(new URL(`./board_files/${POLICIES_ZIP}`, import.meta.url))))
        .filter(([name]) => name.endsWith(".onnx") && !name.includes("/"))
        .map(([file, bytes]) => ({ file, bytes }))
        .sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : 0)
}
