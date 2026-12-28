// The network-safety tool compiled for this computer from the current script, the way m20tool/build.ts builds the
// board's (so a test never runs a stale m20tool/dist binary).
import { assert } from "@std/assert"

const SCRIPT = new URL("../board_files/aos/network_safety_main.js", import.meta.url).pathname

/** `deno compile` the script into a temp folder: its path, and the folder to remove afterwards */
export async function compileNetworkSafety(): Promise<{ path: string; dir: string }> {
    const dir = Deno.makeTempDirSync({ prefix: "m20ns-bin-" })
    const path = `${dir}/m20-network-safety`
    const out = await new Deno.Command(Deno.execPath(), {
        args: ["compile", "-A", "--no-config", "--no-check", "--no-code-cache", "--output", path, SCRIPT],
        stdout: "piped",
        stderr: "piped",
    }).output()
    assert(out.success, `deno compile failed: ${new TextDecoder().decode(out.stderr)}`)
    return { path, dir }
}
