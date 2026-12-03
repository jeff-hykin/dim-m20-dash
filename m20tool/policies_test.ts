// The walking policies read out of rl_deploy (policies.ts) and setup's aos/walking-policies step against a fake AOS.
import { assert, assertEquals } from "@std/assert"
import { createHash } from "node:crypto"
import { extractPolicies, POLICY_DIR, RL_DEPLOY } from "./policies.ts"

const MAIN = new URL("./main.ts", import.meta.url).pathname
const encoder = new TextEncoder()

/** a little-endian ELF64 with one data section and a symbol table: name -> bytes for each symbol */
function fakeElf(symbols: Record<string, Uint8Array>): Uint8Array {
    const dataAddr = 0x1000n
    const names = Object.keys(symbols)
    const data: number[] = []
    const values: number[] = []
    for (const name of names) {
        values.push(data.length)
        data.push(...symbols[name])
    }
    const strtab: number[] = [0]
    const nameOffsets = names.map((name) => {
        const at = strtab.length
        strtab.push(...encoder.encode(name), 0)
        return at
    })
    const headerSize = 64
    const dataOffset = headerSize
    const symtabOffset = dataOffset + data.length
    const symtabSize = (names.length + 1) * 24
    const strtabOffset = symtabOffset + symtabSize
    const shoff = strtabOffset + strtab.length
    const out = new Uint8Array(shoff + 4 * 64)
    const view = new DataView(out.buffer)
    out.set([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1])
    view.setBigUint64(0x28, BigInt(shoff), true)
    view.setUint16(0x3a, 64, true)
    view.setUint16(0x3c, 4, true)
    out.set(data, dataOffset)
    names.forEach((name, i) => {
        const at = symtabOffset + (i + 1) * 24
        view.setUint32(at, nameOffsets[i], true)
        view.setUint16(at + 6, 1, true)
        view.setBigUint64(at + 8, dataAddr + BigInt(values[i]), true)
        view.setBigUint64(at + 16, BigInt(symbols[name].length), true)
    })
    out.set(strtab, strtabOffset)
    const section = (i: number, kind: number, addr: bigint, offset: number, size: number, link = 0, entsize = 0) => {
        const at = shoff + i * 64
        view.setUint32(at + 4, kind, true)
        view.setBigUint64(at + 16, addr, true)
        view.setBigUint64(at + 24, BigInt(offset), true)
        view.setBigUint64(at + 32, BigInt(size), true)
        view.setUint32(at + 40, link, true)
        view.setBigUint64(at + 56, BigInt(entsize), true)
    }
    section(1, 1, dataAddr, dataOffset, data.length)
    section(2, 2, 0n, symtabOffset, symtabSize, 3, 24)
    section(3, 3, 0n, strtabOffset, strtab.length)
    return out
}
const u64 = (n: number) => {
    const bytes = new Uint8Array(8)
    new DataView(bytes.buffer).setBigUint64(0, BigInt(n), true)
    return bytes
}
const onnx = (tag: string) => encoder.encode(`\x08\x07\x12\x07pytorch\x1a\x052.0.0 policy ${tag}`)
const FLAT = onnx("flat")
const STAIR = onnx("stair, longer")
const RL_DEPLOY_FAKE = () =>
    fakeElf({
        "__policy_m20_navi_flat_v4_2_": FLAT,
        "__policy_m20_navi_flat_v4_2__len": u64(FLAT.length),
        "__policy_m20_navi_stair_v7_0_himloco_": STAIR,
        "__policy_m20_navi_stair_v7_0_himloco__len": u64(STAIR.length),
        // not an ONNX model, and one with no length: both skipped
        "__policy_table_": encoder.encode("just some numbers"),
        "__policy_table__len": u64(17),
        "__policy_orphan_": onnx("orphan"),
        "main": encoder.encode("code"),
    })

Deno.test("extractPolicies: each __policy_<name>_ ONNX model with a __len, nothing else", () => {
    const found = extractPolicies(RL_DEPLOY_FAKE())
    assertEquals(found.map((p) => p.file), ["m20_navi_flat_v4_2.onnx", "m20_navi_stair_v7_0_himloco.onnx"])
    assertEquals(found[0].bytes, FLAT)
    assertEquals(found[1].bytes, STAIR)
})

// the office dog's /var/opt/robot/data/m20_shadow/policies (Dec 2026), from rl_deploy v1.5.8 (md5 b16070a4...)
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

Deno.test({
    name:
        "extractPolicies: the real rl_deploy (M20_RL_DEPLOY, vendor IP so not committed) gives the office dog's 15 files",
    ignore: !Deno.env.get("M20_RL_DEPLOY"),
    fn: () => {
        const found = extractPolicies(Deno.readFileSync(Deno.env.get("M20_RL_DEPLOY")!))
        const md5 = Object.fromEntries(found.map((p) => [p.file, createHash("md5").update(p.bytes).digest("hex")]))
        assertEquals(md5, OFFICE_DOG_MD5)
    },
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

Deno.test("aos/walking-policies: skipped without rl_deploy; writes each model once, a rerun changes nothing; the revert removes only those", async () => {
    const root = Deno.makeTempDirSync({ prefix: "m20policies-" })
    try {
        Deno.mkdirSync(`${root}/home/user`, { recursive: true })
        assert((await step(root, "aos/walking-policies", "check")).data?.missing)

        Deno.mkdirSync(`${root}${RL_DEPLOY.replace(/\/[^/]*$/, "")}`, { recursive: true })
        Deno.writeFileSync(`${root}${RL_DEPLOY}`, RL_DEPLOY_FAKE())
        Deno.mkdirSync(`${root}${POLICY_DIR}`, { recursive: true })
        Deno.writeTextFileSync(`${root}${POLICY_DIR}/mine.onnx`, "someone else's")
        assertEquals((await step(root, "aos/walking-policies", "check")).todos.length, 2)
        await step(root, "aos/walking-policies", "apply")
        assertEquals((await step(root, "aos/walking-policies", "check")).todos, [])
        assertEquals(Deno.readFileSync(`${root}${POLICY_DIR}/m20_navi_flat_v4_2.onnx`), FLAT)
        assertEquals(Deno.statSync(`${root}${POLICY_DIR}/m20_navi_flat_v4_2.onnx`).mode! & 0o777, 0o644)
        const mtime = Deno.statSync(`${root}${POLICY_DIR}/m20_navi_flat_v4_2.onnx`).mtime
        await step(root, "aos/walking-policies", "apply")
        assertEquals(Deno.statSync(`${root}${POLICY_DIR}/m20_navi_flat_v4_2.onnx`).mtime, mtime, "a rerun rewrote it")

        assertEquals((await step(root, "aos/walking-policies", "revert-check")).todos.length, 2)
        await step(root, "aos/walking-policies", "revert")
        assertEquals((await step(root, "aos/walking-policies", "revert-check")).todos, [])
        assertEquals([...Deno.readDirSync(`${root}${POLICY_DIR}`)].map((e) => e.name), ["mine.onnx"])
    } finally {
        Deno.removeSync(root, { recursive: true })
    }
})
