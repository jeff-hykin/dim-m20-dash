// The RTL8851BU USB Wi-Fi driver for GOS (github.com/jeff-hykin/rtl8851bu_mac): a static aarch64 binary that nix built
// and pushed, signed, to the dimos-nix-cache R2 bucket. Fetched here with plain HTTPS (narinfo, then the uncompressed
// NAR), checked against the pinned hash, so no nix is needed on this computer.
import { download } from "./downloads.ts"

/** the public URL of the dimos-nix-cache bucket */
export const NIX_CACHE = "https://pub-18ed8210d82a4563a7e7269c4ce48a1c.r2.dev"
/** `nix build github:jeff-hykin/rtl8851bu_mac/6397123#rtl8851bu-aarch64-linux` (branch jeff/feat/sta_go_concurrent: `serve`, `--mac-file`)'s output (pushed by its
 * scripts/push_prebuilt.ts, which prints these three pins), and its NAR's sha256 (hex) */
export const USB_WIFI_STORE_PATH = "/nix/store/ajnpyhsyar94b2nscvrclbfp7in7abqp-rtl8851bu-0.1.0"
export const USB_WIFI_NAR_SHA256 = "466f3f02f45cb6a30d2fc84984f79ad4b0348e0f620809e64d19efebc9f6a08c"
/** the binary's own sha256 (hex): what the board step compares the installed one against */
export const USB_WIFI_SHA256 = "362378e1bdfe4e0d282668df2b0faae6583c74ba53925cafd377f8a03db939d5"

const hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("")

/** The files in a NAR (path -> contents), enough of the format for a store path of plain files and directories. */
export function readNar(nar: Uint8Array): Map<string, Uint8Array> {
    const view = new DataView(nar.buffer, nar.byteOffset, nar.byteLength)
    let pos = 0
    const bytes = () => {
        const length = Number(view.getBigUint64(pos, true))
        const start = pos + 8
        pos = start + Math.ceil(length / 8) * 8
        return nar.subarray(start, start + length)
    }
    const text = () => new TextDecoder().decode(bytes())
    const expect = (want: string) => {
        const got = text()
        if (got !== want) {
            throw new Error(`bad NAR: expected "${want}", got "${got}"`)
        }
    }
    const files = new Map<string, Uint8Array>()
    const node = (path: string) => {
        expect("(")
        expect("type")
        const type = text()
        if (type === "regular") {
            let tag = text()
            if (tag === "executable") {
                expect("")
                tag = text()
            }
            if (tag !== "contents") {
                throw new Error(`bad NAR: expected "contents", got "${tag}"`)
            }
            files.set(path, bytes())
            expect(")")
        } else if (type === "directory") {
            for (let tag = text(); tag !== ")"; tag = text()) {
                if (tag !== "entry") {
                    throw new Error(`bad NAR: expected "entry", got "${tag}"`)
                }
                expect("(")
                expect("name")
                const name = text()
                expect("node")
                node(path ? `${path}/${name}` : name)
                expect(")")
            }
        } else if (type === "symlink") {
            expect("target")
            text()
            expect(")")
        } else {
            throw new Error(`bad NAR: unknown node type "${type}"`)
        }
    }
    expect("nix-archive-1")
    node("")
    return files
}

/** The driver for GOS: M20TOOL_USB_WIFI_BINARY, else the pinned build from the nix cache (downloaded once). */
export async function usbWifiBinary(): Promise<string> {
    const given = Deno.env.get("M20TOOL_USB_WIFI_BINARY")
    if (given) {
        return given
    }
    const hash = USB_WIFI_STORE_PATH.split("/").pop()!.slice(0, 32)
    const response = await fetch(`${NIX_CACHE}/${hash}.narinfo`)
    if (!response.ok) {
        throw new Error(
            `the USB Wi-Fi driver isn't in the nix cache (${NIX_CACHE}/${hash}.narinfo: HTTP ${response.status})`,
        )
    }
    const info = Object.fromEntries(
        (await response.text()).split("\n").filter((line) => line.includes(": ")).map((line) =>
            line.split(/: (.*)/s).slice(0, 2)
        ),
    )
    if (info.Compression && info.Compression !== "none") {
        throw new Error(
            `the cached USB Wi-Fi driver is ${info.Compression}-compressed; m20tool reads only uncompressed NARs`,
        )
    }
    const narPath = await download(`${NIX_CACHE}/${info.URL}`, `rtl8851bu-${hash}.nar`)
    const nar = await Deno.readFile(narPath)
    if (hex(await crypto.subtle.digest("SHA-256", nar)) !== USB_WIFI_NAR_SHA256) {
        await Deno.remove(narPath)
        throw new Error("the downloaded USB Wi-Fi driver doesn't match the pinned hash")
    }
    const binary = readNar(nar).get("bin/rtl8851bu")
    if (!binary) {
        throw new Error("the cached USB Wi-Fi driver has no bin/rtl8851bu")
    }
    const path = narPath.replace(/\.nar$/, "")
    await Deno.writeFile(path, binary, { mode: 0o755 })
    return path
}
