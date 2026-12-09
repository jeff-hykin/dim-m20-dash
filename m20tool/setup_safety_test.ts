// Setup's safety rails: a bind-mounted m20tool is left alone, a hand-made PTP setup isn't overridden, native build
// outputs are never staged or synced, nothing restages / resyncs / restarts a Host under a live dimos run, --skip,
// failures collected (only a critical one stops setup) and a dry run's "would run after".
import { assert, assertEquals, assertRejects, assertStringIncludes } from "@std/assert"
import { attempt, notUnderARun, type Run, RUN_IS_UP, runStep, type Step } from "./setup.ts"
import { NATIVE_OUTPUTS } from "./steps.ts"
import { BOARD_BIN } from "./dog.ts"

const here = new URL(".", import.meta.url).pathname
const MAIN = `${here}main.ts`

/** a fake board folder (M20_TEST_ROOT) with fake tools on PATH */
function fakeBoard(tools: Record<string, string>) {
    const dir = Deno.makeTempDirSync({ prefix: "m20safety-" })
    const root = `${dir}/root`
    Deno.mkdirSync(`${dir}/bin`)
    Deno.mkdirSync(`${root}/home/user`, { recursive: true })
    for (const [name, text] of Object.entries(tools)) {
        Deno.writeTextFileSync(`${dir}/bin/${name}`, `#!/bin/bash\n${text}\n`, { mode: 0o755 })
    }
    const env = { PATH: `${dir}/bin:${Deno.env.get("PATH")}`, M20_TEST_ROOT: root, NO_COLOR: "1", FAKE: dir }
    return { dir, root, env }
}

async function boardStep(env: Record<string, string>, id: string, mode: string, params: object = {}) {
    const child = new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--unstable-net", MAIN, "board-step", id, mode],
        env,
        stdin: "piped",
        stdout: "piped",
        stderr: "piped",
    }).spawn()
    const writer = child.stdin.getWriter()
    await writer.write(new TextEncoder().encode(JSON.stringify(params)))
    await writer.close()
    const out = await child.output()
    const line = new TextDecoder().decode(out.stdout).split("\n").find((l) => l.startsWith("M20TOOL "))
    assert(line, `${id} ${mode}: ${new TextDecoder().decode(out.stderr)}`)
    return JSON.parse(line.slice(8)) as { todos: string[]; data?: { missing?: string }; error?: string }
}

Deno.test("self-install: a bind-mounted m20tool is skipped, not replaced; a leftover m20tool.m20tool-new is removed", async () => {
    // findmnt says BOARD_BIN is a mount point
    const fake = fakeBoard({ findmnt: `[ "\${@: -1}" = "$M20_TEST_ROOT${BOARD_BIN}" ]` })
    try {
        Deno.mkdirSync(`${fake.root}/usr/local/bin`, { recursive: true })
        Deno.writeTextFileSync(`${fake.root}${BOARD_BIN}`, "#!/bin/sh\necho wrapper\n", { mode: 0o755 })
        Deno.writeTextFileSync(`${fake.root}${BOARD_BIN}.m20tool-new`, "half a copy")
        const before = await boardStep(fake.env, "gos/self-install", "check")
        assertEquals(before.todos, [`a leftover ${BOARD_BIN}.m20tool-new`])
        const after = await boardStep(fake.env, "gos/self-install", "apply")
        assertEquals(after.todos, [])
        assertEquals(after.data?.missing, "m20tool is bind-mounted (a wrapper); not replaced")
        assertEquals(Deno.readTextFileSync(`${fake.root}${BOARD_BIN}`), "#!/bin/sh\necho wrapper\n")
        assert(![...Deno.readDirSync(`${fake.root}/usr/local/bin`)].some((e) => e.name.endsWith(".m20tool-new")))
    } finally {
        Deno.removeSync(fake.dir, { recursive: true })
    }
})

Deno.test("time steps: a hand-made PTP setup (m20time.conf drop-ins, AOS the time master) is skipped, not overridden", async () => {
    const fake = fakeBoard({})
    try {
        const dropins = `${fake.root}/etc/systemd/system/phc2sys.service.d`
        Deno.mkdirSync(dropins, { recursive: true })
        Deno.writeTextFileSync(
            `${dropins}/m20time.conf`,
            "[Service]\nExecStart=\nExecStart=/usr/sbin/phc2sys -m -s CLOCK_REALTIME -c eth0 -w -O 0\n",
        )
        for (const id of ["aos/time", "aos/time-start"]) {
            const result = await boardStep(fake.env, id, "check")
            assertEquals(result.todos, [])
            assertStringIncludes(result.data?.missing ?? "", "hand-made PTP setup")
            assertStringIncludes(result.data?.missing ?? "", "this board's clock is the time master")
        }
        // GOS's side (PHC -> system clock) is hand-made too
        Deno.writeTextFileSync(
            `${dropins}/m20time.conf`,
            "[Service]\nExecStart=\nExecStart=/usr/sbin/phc2sys -m -s eth0 -c CLOCK_REALTIME -w -O 0\n",
        )
        const gos = await boardStep(fake.env, "gos/time", "check")
        assertStringIncludes(gos.data?.missing ?? "", "m20time.conf")
        assert(!(await boardStep(fake.env, "gos/time", "apply")).error)
        assertEquals([...Deno.readDirSync(dropins)].map((e) => e.name), ["m20time.conf"])
        // without one: the usual todos
        Deno.removeSync(`${dropins}/m20time.conf`)
        assert((await boardStep(fake.env, "gos/time", "check")).todos.length > 0)
    } finally {
        Deno.removeSync(fake.dir, { recursive: true })
    }
})

Deno.test("host sync: native build outputs (result, result-*, target) are neither copied to a board nor deleted there", async () => {
    const dir = Deno.makeTempDirSync({ prefix: "m20natives-" })
    try {
        const write = (path: string, text: string) => {
            Deno.mkdirSync(`${dir}/${path.replace(/\/[^/]*$/, "")}`, { recursive: true })
            Deno.writeTextFileSync(`${dir}/${path}`, text)
        }
        write("src/dimos/a/rust/result/bin/a", "stale")
        write("src/dimos/a/rust/target/release/a", "stale")
        write("src/dimos/b/rust/result-x/bin/b", "stale")
        write("src/dimos/a/rust/src/main.rs", "new source")
        write("src/.venv/lib/pkg/result", "a venv file named result")
        write("dst/dimos/a/rust/result/bin/a", "the board's own")
        write("dst/dimos/c/rust/result/bin/c", "the board's own")
        const out = await new Deno.Command("rsync", {
            args: ["-a", "--delete", ...NATIVE_OUTPUTS.flatMap((p) => ["--exclude", p]), `${dir}/src/`, `${dir}/dst/`],
        }).output()
        assertEquals(out.code, 0, new TextDecoder().decode(out.stderr))
        const read = (path: string) => Deno.readTextFileSync(`${dir}/dst/${path}`)
        assertEquals(read("dimos/a/rust/result/bin/a"), "the board's own")
        assertEquals(read("dimos/c/rust/result/bin/c"), "the board's own")
        assertEquals(read("dimos/a/rust/src/main.rs"), "new source")
        assertEquals(read(".venv/lib/pkg/result"), "a venv file named result")
        const missing = (path: string) => assertRejects(() => Deno.stat(`${dir}/dst/${path}`))
        await missing("dimos/a/rust/target")
        await missing("dimos/b/rust/result-x")
    } finally {
        Deno.removeSync(dir, { recursive: true })
    }
})

Deno.test("gos/dimos-run: dimos status showing a run, or the M20 controller running, is a todo", async () => {
    const fake = fakeBoard({ pgrep: "exit 1", ssh: "exit 255" })
    try {
        const checkout = "/var/opt/robot/data/dimos"
        Deno.mkdirSync(`${fake.root}${checkout}/.venv/bin`, { recursive: true })
        const dimos = `${fake.root}${checkout}/.venv/bin/dimos`
        Deno.writeTextFileSync(dimos, "#!/bin/bash\necho 'No run'\n", { mode: 0o755 })
        assertEquals((await boardStep(fake.env, "gos/dimos-run", "check")).todos, [])
        Deno.writeTextFileSync(dimos, "#!/bin/bash\necho '  Run ID:    20261203-m20'\n", { mode: 0o755 })
        assertEquals((await boardStep(fake.env, "gos/dimos-run", "check")).todos, ["dimos status shows a run"])
        Deno.writeTextFileSync(`${fake.dir}/bin/pgrep`, "#!/bin/bash\necho 4242\n", { mode: 0o755 })
        assertEquals((await boardStep(fake.env, "gos/dimos-run", "check")).todos, [
            "dimos status shows a run",
            "m20_controller_module runs on GOS",
        ])
    } finally {
        Deno.removeSync(fake.dir, { recursive: true })
    }
})

/** console.log captured while `fn` runs */
async function output(fn: () => Promise<unknown>): Promise<string> {
    const lines: string[] = []
    const log = console.log
    console.log = (...args: unknown[]) => lines.push(args.join(" "))
    try {
        await fn()
    } finally {
        console.log = log
    }
    return lines.join("\n")
}

type FakeStep = Step & { applied: number; checked: number }
const step = (id: string, done: boolean, extra: Partial<Step> = {}): FakeStep => {
    const s: FakeStep = {
        id,
        title: `step ${id}`,
        where: "GOS",
        applied: 0,
        checked: 0,
        check: () => {
            s.checked++
            return Promise.resolve({ done: done || s.applied > 0, detail: "" })
        },
        plan: () => [`do ${id}`],
        apply: () => {
            s.applied++
            return Promise.resolve()
        },
        ...extra,
    }
    return s
}

Deno.test("--skip: the step isn't checked or run", async () => {
    const skipped = step("gos/time", false)
    const text = await output(() => runStep(skipped, false, { skip: ["gos/time"], changing: new Set() }))
    assertEquals([skipped.checked, skipped.applied], [0, 0])
    assertStringIncludes(text, "[skip] step gos/time\n       skipped (--skip gos/time)")
})

Deno.test("a failed step is collected and setup goes on; a critical one stops it", async () => {
    const failing = (id: string, critical = false) =>
        step(id, false, { critical, apply: () => Promise.reject(new Error("rename failed")) })
    const run: Run = { skip: [], changing: new Set() }
    const failed: string[] = []
    await output(async () => {
        assert(await attempt(failing("gos/self-install"), false, run, failed))
        const next = step("gos/docs", false)
        assert(await attempt(next, false, run, failed))
        assertEquals(next.applied, 1)
        assertEquals(await attempt(failing("aos/network-safety", true), false, run, failed), false)
    })
    assertEquals(failed, ["gos/self-install", "aos/network-safety"])
})

Deno.test("dry run: a step an earlier step's change triggers says 'would run after <it>', not done or skip", async () => {
    const run: Run = { skip: [], changing: new Set() }
    const text = await output(async () => {
        await runStep(step("gos/dimos-host-stage", false), true, run)
        await runStep(step("gos/dimos-host-sync", true, { after: ["gos/dimos-host-stage"] }), true, run)
        await runStep(step("aos/dimos-host", true, { after: ["gos/dimos-host-sync"] }), true, run)
        await runStep(step("gos/m20-run-args", true, { after: ["gos/other"] }), true, run)
    })
    assertStringIncludes(text, "[todo] step gos/dimos-host-sync\n       would run after gos/dimos-host-stage")
    assertStringIncludes(text, "[todo] step aos/dimos-host\n       would run after gos/dimos-host-sync")
    assertStringIncludes(text, "[done] step gos/m20-run-args")
})

Deno.test("a dimos run is up: the Host steps keep their todo and refuse to apply; done steps don't even ask", async () => {
    const dir = Deno.makeTempDirSync({ prefix: "m20runup-" })
    const path = Deno.env.get("PATH")!
    // GOS's m20tool answers gos/dimos-run's check: a run is up
    Deno.writeTextFileSync(
        `${dir}/ssh`,
        `#!/bin/bash\ncat > /dev/null; echo "$*" >> ${dir}/ssh.log; echo 'M20TOOL {"todos":["dimos status shows a run"]}'\n`,
        { mode: 0o755 },
    )
    Deno.env.set("PATH", `${dir}:${path}`)
    try {
        const gos = { name: "GOS", target: "user@10.21.31.104", sharedAddress: true, runner: "m20tool" } as const
        const stage = step("gos/dimos-host-stage", false)
        const guarded = notUnderARun({ gos }, {}, stage)
        const check = await guarded.check()
        assertEquals(check.done, false)
        assertStringIncludes(check.detail!, `${RUN_IS_UP} (dimos status shows a run)`)
        await assertRejects(() => guarded.apply(), Error, RUN_IS_UP)
        assertEquals(stage.applied, 0)
        Deno.removeSync(`${dir}/ssh.log`)
        assertEquals((await notUnderARun({ gos }, {}, step("aos/dimos-host", true)).check()).done, true)
        await assertRejects(() => Deno.stat(`${dir}/ssh.log`))
    } finally {
        Deno.env.set("PATH", path)
        Deno.removeSync(dir, { recursive: true })
    }
})
