// The M20 walking policies in policies.zip (policies.ts) and setup's aos/walking-policies step against a fake AOS.
import { assert, assertEquals } from "@std/assert"
import { createHash } from "node:crypto"
import { policies, POLICY_DIR } from "./policies.ts"

const MAIN = new URL("./main.ts", import.meta.url).pathname

// the office dog's walking policies (Dec 2026)
const OFFICE_DOG_MD5 = {
    "m20_finetune_forward.onnx": "71a565877550e3ef046bd875a1c4aa4d",
    "m20_finetune_stand_15kg.onnx": "989b1861281ed444471e78d45266ddde",
    "m20_flat_v1_4.onnx": "225907211edc4c8b39fa489fa03f0d80",
    "m20_forward_policy_2.onnx": "e5ad06ef633da3bf9660725802175ce4",
    "m20_hmap_motion_v0_2.onnx": "1de63f02eedca5f5030091c2f0af686d",
    "m20_navi_charge_v8_0_isaaclab.onnx": "f83955e3dd34bd09cc72d5aeb52a059e",
    "m20_navi_flat_v4_2.onnx": "b2eb00e0117f4fa923bed2b04c4b585e",
    "m20_navi_stair_v7_0_himloco.onnx": "7475d96644c34f3cfbc1267ee7c855cb",
    "m20_sixaxis_stand.onnx": "dda6740a901c2fd9e04de04ab0af6990",
    "policy_ca9bplatform.onnx": "85b50bb198bd48ae19a60f1fccc435a9",
    "policy_m20_38.onnx": "18e9bf8332c4665d6c566b4df75c815e",
    "policy_m20_50.onnx": "5553a522f8e593b987d2967c1b820b80",
    "policy_m20_5.onnx": "478cdf5c03fbf0c380fe12462ed315f7",
    "policy_m20_backknee6.onnx": "b6b7f064a0d3f3c56946118931bfcf2b",
    "policy_m20_rough_6.onnx": "99488b4a27fd31263542ab075d46b354",
}

Deno.test("policies.zip: the office dog's 15 models, byte for byte", () => {
    const md5 = Object.fromEntries(policies().map((p) => [p.file, createHash("md5").update(p.bytes).digest("hex")]))
    assertEquals(md5, OFFICE_DOG_MD5)
})

async function step(root: string, id: string, mode: string) {
    const out = await new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--unstable-net", MAIN, "board-step", id, mode],
        env: { M20_TEST_ROOT: root, NO_COLOR: "1", PATH: Deno.env.get("PATH")! },
        stdin: "null",
        stdout: "piped",
        stderr: "piped",
    }).output()
    const text = new TextDecoder().decode(out.stdout)
    const line = text.split("\n").reverse().find((l) => l.startsWith("M20TOOL "))
    assert(line, `${id} ${mode}: ${new TextDecoder().decode(out.stderr)}`)
    const result = JSON.parse(line.slice(8))
    assert(!result.error, `${id} ${mode}: ${result.error}`)
    return result as { todos: string[]; data?: { missing?: string } }
}

Deno.test("aos/walking-policies: writes each model once, a rerun changes nothing; the revert removes only those", async () => {
    const root = Deno.makeTempDirSync({ prefix: "m20policies-" })
    const flat = `${root}${POLICY_DIR}/m20_navi_flat_v4_2.onnx`
    try {
        Deno.mkdirSync(`${root}/home/user`, { recursive: true })
        Deno.mkdirSync(`${root}${POLICY_DIR}`, { recursive: true })
        Deno.writeTextFileSync(`${root}${POLICY_DIR}/mine.onnx`, "someone else's")
        Deno.writeTextFileSync(flat, "an older model")
        assertEquals((await step(root, "aos/walking-policies", "check")).todos.length, 15)
        await step(root, "aos/walking-policies", "apply")
        assertEquals((await step(root, "aos/walking-policies", "check")).todos, [])
        const flatModel = policies().find((p) => p.file === "m20_navi_flat_v4_2.onnx")!.bytes
        assertEquals(Deno.readFileSync(flat), flatModel)
        assertEquals(Deno.statSync(flat).mode! & 0o777, 0o644)
        const mtime = Deno.statSync(flat).mtime
        await step(root, "aos/walking-policies", "apply")
        assertEquals(Deno.statSync(flat).mtime, mtime, "a rerun rewrote it")

        assertEquals((await step(root, "aos/walking-policies", "revert-check")).todos.length, 15)
        await step(root, "aos/walking-policies", "revert")
        assertEquals((await step(root, "aos/walking-policies", "revert-check")).todos, [])
        // the replaced model's backup (put keeps one) and someone else's file stay
        assertEquals(
            [...Deno.readDirSync(`${root}${POLICY_DIR}`)].map((e) => e.name).filter((n) =>
                !n.includes(".bak-m20tool-")
            ),
            ["mine.onnx"],
        )
    } finally {
        Deno.removeSync(root, { recursive: true })
    }
})
