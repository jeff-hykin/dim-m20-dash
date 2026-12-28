// The USB Wi-Fi step never prints its password; it installs `rtl8851bu serve` on a fake GOS (idempotent, revertible); the NAR reader m20tool unpacks the cached driver with.
import { assert, assertEquals } from "@std/assert"
import { describe } from "./board.ts"
import { planLines } from "./board_step.ts"
import { MASK } from "./scripts.ts"
import { randomDongleMac, stepById } from "./steps.ts"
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

Deno.test("a dongle's random MAC is unicast and locally administered", () => {
    for (let i = 0; i < 64; i++) {
        const mac = randomDongleMac()
        assert(/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/.test(mac), mac)
        assertEquals(parseInt(mac.slice(0, 2), 16) & 0x03, 0x02, mac)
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

const MAIN = new URL("./main.ts", import.meta.url).pathname
/** systemctl on a fake GOS: units' enabled/active state as files in $FAKE, every call logged */
const SYSTEMCTL = `#!/bin/bash
echo "systemctl $*" >> $FAKE/log
unit="\${@: -1}"
case "$1" in
  is-active) [ -f "$FAKE/active-$unit" ];;
  is-enabled) [ -f "$FAKE/enabled-$unit" ] && echo enabled || echo disabled;;
  enable) touch "$FAKE/enabled-$unit"; [ "$2" = --now ] && touch "$FAKE/active-$unit"; true;;
  disable) rm -f "$FAKE/enabled-$unit"; [ "$2" = --now ] && rm -f "$FAKE/active-$unit"; true;;
  start|restart) touch "$FAKE/active-$unit";;
  stop) rm -f "$FAKE/active-$unit";;
esac
`

async function gosStep(fake: string, mode: string, params: Record<string, unknown>) {
    const out = await new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--unstable-net", MAIN, "board-step", "gos/usb-wifi", mode],
        env: { M20_TEST_ROOT: `${fake}/root`, FAKE: fake, NO_COLOR: "1", PATH: `${fake}/bin:${Deno.env.get("PATH")}` },
        stdin: "piped",
        stdout: "piped",
        stderr: "piped",
    }).spawn()
    const writer = out.stdin.getWriter()
    await writer.write(new TextEncoder().encode(JSON.stringify(params)))
    await writer.close()
    const done = await out.output()
    const text = new TextDecoder().decode(done.stdout)
    const line = text.split("\n").reverse().find((l) => l.startsWith("M20TOOL "))
    assert(line, `${mode}: ${new TextDecoder().decode(done.stderr)}`)
    const result = JSON.parse(line.slice(8))
    assert(!result.error, `${mode}: ${result.error}`)
    return result as { todos: string[]; data?: { live?: { restart?: boolean } } }
}

Deno.test("gos/usb-wifi: installs rtl8851bu serve in place of the old station-only unit, a rerun changes nothing, the revert removes the unit", async () => {
    const fake = Deno.makeTempDirSync({ prefix: "m20usbwifi-" })
    const root = `${fake}/root`
    const read = (path: string) => Deno.readTextFileSync(`${root}${path}`)
    const there = (path: string) => {
        try {
            Deno.statSync(`${root}${path}`)
            return true
        } catch {
            return false
        }
    }
    try {
        Deno.mkdirSync(`${fake}/bin`)
        Deno.writeTextFileSync(`${fake}/bin/systemctl`, SYSTEMCTL, { mode: 0o755 })
        // a GOS from the old setup: the station-only unit, enabled and running
        Deno.mkdirSync(`${root}/etc/systemd/system`, { recursive: true })
        Deno.writeTextFileSync(`${root}/etc/systemd/system/rtl8851bu.service`, "[Service]\nExecStart=rtl8851bu run\n")
        Deno.writeTextFileSync(`${fake}/enabled-rtl8851bu.service`, "")
        Deno.writeTextFileSync(`${fake}/active-rtl8851bu.service`, "")
        const binary = new TextEncoder().encode("\x7fELF the serve build")
        const sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", binary))].map((b) =>
            b.toString(16).padStart(2, "0")
        ).join("")
        const upload = "/tmp/m20tool-upload-rtl8851bu"
        Deno.mkdirSync(`${root}/tmp`, { recursive: true })
        Deno.writeFileSync(`${root}${upload}`, binary)
        const params = { ssid: "office", password: PASSWORD, usbWifiSha256: sha }

        const before = await gosStep(fake, "check", params)
        assert(
            before.todos.some((t) => t.includes("old /etc/systemd/system/rtl8851bu.service")),
            before.todos.join("\n"),
        )
        assert(before.todos.some((t) => t.includes("/etc/rtl8851bu-go/pw")), before.todos.join("\n"))
        assert(before.todos.some((t) => t.includes("/etc/rtl8851bu/mac")), before.todos.join("\n"))
        await gosStep(fake, "apply", { ...params, upload, live: before.data!.live })

        assertEquals((await gosStep(fake, "check", params)).todos, [])
        assert(!there("/etc/systemd/system/rtl8851bu.service"), "the old unit is still there")
        assert(!there(upload), "the upload is still there")
        const unit = read("/etc/systemd/system/rtl8851bu-go.service")
        assert(
            unit.includes("rtl8851bu serve --mode both") && unit.includes("--sta-config /etc/rtl8851bu/config") &&
                unit.includes("--mac-file /etc/rtl8851bu/mac"),
            unit,
        )
        const mac = read("/etc/rtl8851bu/mac").trim()
        assertEquals(parseInt(mac.slice(0, 2), 16) & 0x03, 0x02, mac)
        assertEquals(read("/etc/rtl8851bu/config"), `ssid=office\npassword=${PASSWORD}\n`)
        assertEquals(Deno.statSync(`${root}/etc/rtl8851bu/config`).mode! & 0o777, 0o600)
        const passphrase = read("/etc/rtl8851bu-go/pw").trim()
        assert(/^[A-Za-z0-9]{20}$/.test(passphrase), passphrase)
        assertEquals(Deno.statSync(`${root}/etc/rtl8851bu-go/pw`).mode! & 0o777, 0o600)
        let log = Deno.readTextFileSync(`${fake}/log`)
        assert(log.includes("systemctl disable --now rtl8851bu.service"), log)
        assert(log.includes("systemctl restart rtl8851bu-go.service"), log)
        assert(!log.includes(PASSWORD), "the password was on a command line")

        // Desktop's ctl connect adds a hostname, and the group keeps its passphrase: a rerun leaves both, restarts nothing
        Deno.writeTextFileSync(`${root}/etc/rtl8851bu/config`, `ssid=office\npassword=${PASSWORD}\nhostname=m20-gos\n`)
        Deno.removeSync(`${fake}/log`)
        const again = await gosStep(fake, "check", params)
        assertEquals(again.todos, [])
        await gosStep(fake, "apply", { ...params, live: again.data!.live })
        log = Deno.readTextFileSync(`${fake}/log`)
        assert(!/restart|disable|start rtl8851bu-go/.test(log.replace("is-active", "")), log)
        assert(read("/etc/rtl8851bu/config").includes("hostname=m20-gos"))
        assertEquals(read("/etc/rtl8851bu-go/pw").trim(), passphrase)
        assertEquals(read("/etc/rtl8851bu/mac").trim(), mac)

        // another network: the config is rewritten and the service restarted
        const other = await gosStep(fake, "check", { ...params, ssid: "lab" })
        assertEquals(other.todos, ["/etc/rtl8851bu/config missing or for another network"])
        assertEquals(other.data!.live!.restart, true)

        // the revert: the unit stopped and gone; the binary, network and passphrase stay
        assertEquals((await gosStep(fake, "revert-check", params)).todos.length, 2)
        await gosStep(fake, "revert", params)
        assertEquals((await gosStep(fake, "revert-check", params)).todos, [])
        assert(!there("/etc/systemd/system/rtl8851bu-go.service"))
        assert(
            there("/usr/local/libexec/rtl8851bu/rtl8851bu") && there("/etc/rtl8851bu/config") &&
                there("/etc/rtl8851bu-go/pw") && there("/etc/rtl8851bu/mac"),
        )
        assert(Deno.readTextFileSync(`${fake}/log`).includes("systemctl disable --now rtl8851bu-go.service"))
    } finally {
        Deno.removeSync(fake, { recursive: true })
    }
})
