// --board-password / --hotspot-password: an override reaches every ssh login and sudo (laptop and board side), the
// defaults stay as they were without them, and an override never prints. Fake ssh and sudo on PATH log what they got.
import { assert, assertEquals, assertStringIncludes } from "@std/assert"
import { BOARD_PASSWORD, HOTSPOT_PASSWORD, passwords, usePasswords } from "./dog.ts"
import { boardStep, run } from "./remote.ts"
import { redact } from "./scripts.ts"

const here = new URL(".", import.meta.url).pathname
const MAIN = `${here}main.ts`
const SECRET = "hunter2-Xq"

// ssh: logs "<remote command> <<< <stdin>" and, with SSH_ASKPASS, what that prints; answers systemctl show as active
const SSH = `#!/bin/bash
cmd="\${@: -1}"; input=$(cat)
echo "$cmd <<< $input" >> $FAKE/ssh.log
[ -n "\${SSH_ASKPASS:-}" ] && echo "askpass: $($SSH_ASKPASS)" >> $FAKE/ssh.log
case "$cmd" in *"systemctl show"*) printf 'ActiveState=active\\nSubState=running\\nActiveEnterTimestamp=now\\n' ;; esac
case "$cmd" in *board-step*) echo 'M20TOOL {"todos":[]}' ;; esac
exit 0`
// sudo: logs its stdin and the parameters file it was handed
const SUDO = `#!/bin/bash
echo "stdin: $(cat)" >> $FAKE/sudo.log
while [ $# -gt 0 ]; do [ "$1" = --input ] && echo "input: $(cat "$2")" >> $FAKE/sudo.log; shift; done
exit 0`

function fakes() {
    const dir = Deno.makeTempDirSync({ prefix: "m20passwords-" })
    Deno.mkdirSync(`${dir}/bin`)
    Deno.writeTextFileSync(`${dir}/bin/ssh`, SSH, { mode: 0o755 })
    Deno.writeTextFileSync(`${dir}/bin/sudo`, SUDO, { mode: 0o755 })
    const env = { PATH: `${dir}/bin:${Deno.env.get("PATH")}`, FAKE: dir, NO_COLOR: "1" }
    const read = (name: string) => {
        try {
            return Deno.readTextFileSync(`${dir}/${name}`)
        } catch {
            return ""
        }
    }
    return { dir, env, ssh: () => read("ssh.log"), sudo: () => read("sudo.log") }
}

async function m20tool(env: Record<string, string>, args: string[], stdin?: string) {
    const child = new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--unstable-net", MAIN, ...args],
        env,
        stdin: stdin === undefined ? "null" : "piped",
        stdout: "piped",
        stderr: "piped",
    }).spawn()
    if (stdin !== undefined) {
        const writer = child.stdin.getWriter()
        await writer.write(new TextEncoder().encode(stdin))
        await writer.close()
    }
    const out = await child.output()
    const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes)
    return { code: out.code, output: text(out.stdout) + text(out.stderr) }
}

Deno.test("restart_basic_server: sudo on AOS gets --board-password, else the default; the override never prints", async () => {
    const fake = fakes()
    try {
        const plain = await m20tool(fake.env, ["restart_basic_server"])
        assertEquals(plain.code, 0, plain.output)
        assertStringIncludes(fake.ssh(), `sudo -S -p '' systemctl restart basic_server.service <<< ${BOARD_PASSWORD}`)

        Deno.removeSync(`${fake.dir}/ssh.log`)
        const overridden = await m20tool(fake.env, ["restart_basic_server", "--board-password", SECRET])
        assertEquals(overridden.code, 0, overridden.output)
        assertStringIncludes(fake.ssh(), `sudo -S -p '' systemctl restart basic_server.service <<< ${SECRET}`)
        assert(!overridden.output.includes(SECRET))

        const dry = await m20tool(fake.env, [
            "--board-password",
            SECRET,
            "--hotspot-password",
            "hot-Xq",
            "restart_basic_server",
            "--dry-run",
        ])
        assertEquals(dry.code, 0, dry.output)
        assertStringIncludes(dry.output, "systemctl restart basic_server.service")
        assert(!dry.output.includes(SECRET) && !dry.output.includes("hot-Xq"))
    } finally {
        Deno.removeSync(fake.dir, { recursive: true })
    }
})

Deno.test("help and --help still show the default passwords and name the overrides", async () => {
    const help = await m20tool({ NO_COLOR: "1", PATH: Deno.env.get("PATH")! }, ["help"])
    assertStringIncludes(help.output, `password: ${BOARD_PASSWORD}`)
    assertStringIncludes(help.output, `password ${HOTSPOT_PASSWORD}`)
    assertStringIncludes(help.output, "--board-password")
    assertStringIncludes(help.output, "--hotspot-password")
    const setupHelp = await m20tool({ NO_COLOR: "1", PATH: Deno.env.get("PATH")! }, ["setup", "--help"])
    assertStringIncludes(setupHelp.output, "--board-password")
})

Deno.test("board-step: a root step's sudo gets the parameters' boardPassword, else the default", async () => {
    const fake = fakes()
    try {
        await m20tool(fake.env, ["board-step", "aos/walking-policies", "check"], JSON.stringify({}))
        assertStringIncludes(fake.sudo(), `stdin: ${BOARD_PASSWORD}\n`)

        Deno.removeSync(`${fake.dir}/sudo.log`)
        const params = { boardPassword: SECRET }
        await m20tool(fake.env, ["board-step", "aos/walking-policies", "check"], JSON.stringify(params))
        assertStringIncludes(fake.sudo(), `stdin: ${SECRET}\n`)

        // tailscale-up: the password comes in a file (the terminal is ssh's stdin), which it deletes
        Deno.removeSync(`${fake.dir}/sudo.log`)
        const input = `${fake.dir}/input.json`
        Deno.writeTextFileSync(input, JSON.stringify(params))
        await m20tool(fake.env, ["board-step", "tailscale-up", "AOS", "--input", input])
        assertStringIncludes(fake.sudo(), `stdin: ${SECRET}\n`)
        assert(!fake.sudo().includes("input:"), "tailscale-up's root copy got a parameters file")
        assertEquals([...Deno.readDirSync(fake.dir)].some((e) => e.name === "input.json"), false)
    } finally {
        Deno.removeSync(fake.dir, { recursive: true })
    }
})

Deno.test("laptop side: board steps get boardPassword on stdin, the askpass script prints it; defaults without an override", async () => {
    const fake = fakes()
    const path = Deno.env.get("PATH")!
    Deno.env.set("PATH", fake.env.PATH)
    Deno.env.set("FAKE", fake.dir)
    const board = { name: "AOS", target: "user@10.21.31.103", sharedAddress: true, runner: "m20tool" } as const
    try {
        usePasswords()
        await boardStep({ ...board }, "aos/walking-policies", "check", {})
        await run({ ...board }, "true", { password: true })
        assertStringIncludes(fake.ssh(), `"boardPassword":"${BOARD_PASSWORD}"`)
        assertStringIncludes(fake.ssh(), `askpass: ${BOARD_PASSWORD}\n`)

        Deno.removeSync(`${fake.dir}/ssh.log`)
        usePasswords(SECRET, "hot-Xq")
        await boardStep({ ...board }, "aos/walking-policies", "check", { ssid: "office" })
        await run({ ...board }, "true", { password: true })
        assertStringIncludes(fake.ssh(), `{"ssid":"office","boardPassword":"${SECRET}"}`)
        assertStringIncludes(fake.ssh(), `askpass: ${SECRET}\n`)
        assertEquals(redact(`sudo said ${SECRET}, hotspot hot-Xq`), "sudo said ********, hotspot ********")
        // the public defaults are never masked (an apostrophe is everywhere in the output)
        assertEquals(redact("doesn't"), "doesn't")
    } finally {
        usePasswords()
        assertEquals(passwords, { board: BOARD_PASSWORD, hotspot: HOTSPOT_PASSWORD })
        Deno.env.set("PATH", path)
        Deno.removeSync(fake.dir, { recursive: true })
    }
})
