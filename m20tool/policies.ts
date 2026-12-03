// The vendor walking policies the dimos M20 controller runs: ONNX models linked into AOS's rl_deploy binary (vendor IP, never committed), read out as dimos's extract_policies.py does.

export const RL_DEPLOY = "/opt/robot/share/rl_deploy/bin/rl_deploy"
/** where setup puts them on AOS, and what rust_on passes as --m20controller.policy-dir */
export const POLICY_DIR = "/var/opt/robot/data/m20_shadow/policies"

type Section = { kind: number; addr: bigint; offset: number; size: number; link: number; entsize: number }

/** name -> (file offset, size) for every defined symbol of a little-endian ELF64 file */
export function elfSymbols(data: Uint8Array): Map<string, { offset: number; size: number }> {
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
    if (
        data[0] !== 0x7f || data[1] !== 0x45 || data[2] !== 0x4c || data[3] !== 0x46 || data[4] !== 2 || data[5] !== 1
    ) {
        throw new Error("not a little-endian ELF64 file")
    }
    const shoff = Number(view.getBigUint64(0x28, true))
    const shentsize = view.getUint16(0x3a, true)
    const shnum = view.getUint16(0x3c, true)
    const sections: Section[] = []
    for (let i = 0; i < shnum; i++) {
        const at = shoff + i * shentsize
        sections.push({
            kind: view.getUint32(at + 4, true),
            addr: view.getBigUint64(at + 16, true),
            offset: Number(view.getBigUint64(at + 24, true)),
            size: Number(view.getBigUint64(at + 32, true)),
            link: view.getUint32(at + 40, true),
            entsize: Number(view.getBigUint64(at + 56, true)),
        })
    }
    const decoder = new TextDecoder()
    const symbols = new Map<string, { offset: number; size: number }>()
    for (const section of sections) {
        // SHT_SYMTAB, SHT_DYNSYM
        if (section.kind !== 2 && section.kind !== 11) {
            continue
        }
        const strtab = sections[section.link].offset
        for (let k = 0; k < section.size / section.entsize; k++) {
            const at = section.offset + k * section.entsize
            const nameOffset = view.getUint32(at, true)
            const shndx = view.getUint16(at + 6, true)
            if (shndx === 0 || shndx >= shnum) {
                continue
            }
            const start = strtab + nameOffset
            const name = decoder.decode(data.subarray(start, data.indexOf(0, start)))
            const home = sections[shndx]
            symbols.set(name, {
                offset: Number(view.getBigUint64(at + 8, true) - home.addr) + home.offset,
                size: Number(view.getBigUint64(at + 16, true)),
            })
        }
    }
    return symbols
}

/** each `__policy_<name>_` byte array (its length in `__policy_<name>__len`) that is an ONNX model, as <name>.onnx */
export function extractPolicies(data: Uint8Array): { file: string; bytes: Uint8Array }[] {
    const symbols = elfSymbols(data)
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
    const marker = new TextEncoder().encode("pytorch")
    const found: { file: string; bytes: Uint8Array }[] = []
    for (const [name, { offset }] of [...symbols].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
        if (!name.startsWith("__policy_") || !name.endsWith("_") || name.endsWith("__len")) {
            continue
        }
        const length = symbols.get(`${name}_len`)
        if (!length) {
            continue
        }
        const bytes = data.subarray(offset, offset + Number(view.getBigUint64(length.offset, true)))
        const head = bytes.subarray(0, 32)
        // an ONNX model from torch.onnx carries "pytorch" as its producer near the start
        if (!head.some((_, i) => marker.every((c, j) => head[i + j] === c))) {
            continue
        }
        found.push({ file: `${name.slice("__policy_".length, -1)}.onnx`, bytes })
    }
    return found
}
