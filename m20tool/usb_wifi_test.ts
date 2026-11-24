// The USB Wi-Fi step never prints its password, and the NAR reader m20tool unpacks the cached driver with.
import { assert, assertEquals } from "@std/assert"
import { describe } from "./board.ts"
import { planLines } from "./board_step.ts"
import { MASK } from "./scripts.ts"
import { stepById } from "./steps.ts"
import { readNar } from "./usb_wifi.ts"

const PASSWORD = "hunter2-Sekr3t!"

Deno.test("the USB Wi-Fi step's plan shows ******** and never the password, and no command line carries it", () => {
    const params = { ssid: "office", password: PASSWORD }
    const plan = planLines("gos/usb-wifi", params).join("\n")
    assert(!plan.includes(PASSWORD), plan)
    assert(plan.includes(MASK), plan)
    for (const action of stepById("gos/usb-wifi")!.actions(params)) {
        if (action.kind === "exec") {
            assert(!action.argv.join(" ").includes(PASSWORD))
        }
        assert(!describe(action).includes(PASSWORD))
    }
})

/** a NAR, written the way nix does: 8-byte little-endian lengths, contents padded to 8 bytes */
function nar(...parts: (string | Uint8Array)[]): Uint8Array {
    const chunks: Uint8Array[] = []
    for (const part of parts) {
        const bytes = typeof part === "string" ? new TextEncoder().encode(part) : part
        const length = new Uint8Array(8)
        new DataView(length.buffer).setBigUint64(0, BigInt(bytes.length), true)
        chunks.push(length, bytes, new Uint8Array((8 - (bytes.length % 8)) % 8))
    }
    const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0))
    let at = 0
    for (const chunk of chunks) {
        out.set(chunk, at)
        at += chunk.length
    }
    return out
}

Deno.test("readNar unpacks a directory with an executable, a nested file and a symlink", () => {
    const binary = new Uint8Array([0x7f, 0x45, 0x4c, 0x46, 1, 2, 3])
    const files = readNar(nar(
        "nix-archive-1",
        "(",
        "type",
        "directory",
        "entry",
        "(",
        "name",
        "bin",
        "node",
        "(",
        "type",
        "directory",
        "entry",
        "(",
        "name",
        "rtl8851bu",
        "node",
        "(",
        "type",
        "regular",
        "executable",
        "",
        "contents",
        binary,
        ")",
        ")",
        ")",
        ")",
        "entry",
        "(",
        "name",
        "link",
        "node",
        "(",
        "type",
        "symlink",
        "target",
        "bin/rtl8851bu",
        ")",
        ")",
        "entry",
        "(",
        "name",
        "readme",
        "node",
        "(",
        "type",
        "regular",
        "contents",
        "hello",
        ")",
        ")",
        ")",
    ))
    assertEquals(files.get("bin/rtl8851bu"), binary)
    assertEquals(new TextDecoder().decode(files.get("readme")), "hello")
    assertEquals([...files.keys()].sort(), ["bin/rtl8851bu", "readme"])
})
