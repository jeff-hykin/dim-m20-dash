// rust_on.sh / vendor_on.sh (board_files/gos/switch) against a fake dog: fake ssh, sudo, systemctl, pgrep, m20tool and dimos.
import { assert, assertEquals, assertStringIncludes } from "@std/assert"
import { RUST_RUN_ARGS, SWITCH_CONF, SWITCH_DIR, SWITCH_SCRIPTS, SWITCH_UNITS, switchConfig } from "./switch.ts"
import { VENDOR_UNITS } from "./modes.ts"
import { POLICY_DIR } from "./policies.ts"
import { STAGED_REVISION } from "./dimos_host.ts"
import { BOARD_PASSWORD } from "./dog.ts"

const here = new URL(".", import.meta.url).pathname
const MAIN = `${here}main.ts`

// every board's systemd in $FAKE/units/<board>/<unit> (present = active); each write logged as "<board> <cmd> <unit>"
const FAKES: Record<string, string> = {
    ssh: `#!/bin/bash
cmd="\${@: -1}"; host="\${@: -2:1}"
case "\${host#*@}" in 10.21.31.103) b=AOS ;; 10.21.31.106) b=NOS ;; *) exit 255 ;; esac
FAKE_BOARD=$b exec bash -c "$cmd"`,
    sudo: `#!/bin/bash
while [ "\${1:-}" != "\${1#-}" ]; do [ "$1" = -p ] && shift; shift; done
cat >> $FAKE/sudo_stdin; exec "$@"`,
    systemctl: `#!/bin/bash
b=\${FAKE_BOARD:-GOS}; d=$FAKE/units/$b; mkdir -p $d
cmd=$1; shift
for u in "$@"; do case "$u" in -*) continue ;; esac
  case "$cmd" in
    is-active) [ -e $d/$u ] && echo active || { echo inactive; exit 3; } ;;
    stop) [ -e $d/$u ] && echo "$b stop $u" >> $FAKE/log; rm -f $d/$u ;;
    start|restart) echo "$b $cmd $u" >> $FAKE/log; touch $d/$u ;;
  esac
done`,
    pgrep: `#!/bin/bash
b=\${FAKE_BOARD:-GOS}
case "$*" in
  "-x rl_deploy") [ -e $FAKE/units/AOS/rl_deploy.service ] && echo 101 || exit 1 ;;
  "-x m20_controller_"|"-x yesense_imu") [ -e $FAKE/running ] && echo 202 || exit 1 ;;
  *) exit 1 ;;
esac`,
    m20tool: `#!/bin/bash
echo "motion: \${FAKE_MOTION:-sit}"`,
    setsid: `#!/bin/bash
exec "$@"`,
}
// the checkout's dimos: status, host ls (all three Hosts on the checkout's commit), run (records its args), stop
const DIMOS = `#!/bin/bash
case "$1" in
  status) [ -e $FAKE/running ] && echo "  Run ID:    20261202-m20" ;;
  host) for b in aos gos nos; do echo "$b board=$b $(git rev-parse --short=10 HEAD)"; done ;;
  run) shift; printf '%s\\n' "$@" > $FAKE/run_args; touch $FAKE/running ;;
  stop) rm -f $FAKE/running ;;
esac`

type Dog = { dir: string; checkout: string; env: Record<string, string> }

async function sh(cwd: string, env: Record<string, string>, ...argv: string[]) {
    const out = await new Deno.Command(argv[0], { args: argv.slice(1), cwd, env, stdout: "piped", stderr: "piped" })
        .output()
    const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes)
    return { code: out.code, stdout: text(out.stdout), stderr: text(out.stderr) }
}

/** dimos's code_revision as m20tool's stage step writes it (the diff trimmed, as exec reads it) */
async function stagedRevision(dog: Dog) {
    const commit = (await sh(dog.checkout, dog.env, "git", "rev-parse", "HEAD")).stdout.trim()
    const diff = (await sh(dog.checkout, dog.env, "git", "diff", "HEAD", "--full-index", "--no-ext-diff", "--no-color"))
        .stdout.trim()
    if (!diff) {
        return commit
    }
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(diff))
    return `${commit}+${[...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 8)}`
}

async function makeDog(password = BOARD_PASSWORD): Promise<Dog> {
    const dir = Deno.makeTempDirSync({ prefix: "m20switch-" })
    Deno.mkdirSync(`${dir}/bin`)
    for (const [name, text] of Object.entries(FAKES)) {
        Deno.writeTextFileSync(`${dir}/bin/${name}`, text, { mode: 0o755 })
    }
    const checkout = `${dir}/dimos`
    Deno.mkdirSync(`${checkout}/.venv/bin`, { recursive: true })
    Deno.writeTextFileSync(`${checkout}/.venv/bin/dimos`, DIMOS, { mode: 0o755 })
    Deno.writeTextFileSync(`${checkout}/.gitignore`, ".venv/\n")
    Deno.writeTextFileSync(`${checkout}/README.md`, "dimos\n")
    const env = {
        PATH: `${dir}/bin:${Deno.env.get("PATH")}`,
        FAKE: dir,
        HOME: dir,
        GIT_CONFIG_GLOBAL: "/dev/null",
        GIT_CONFIG_NOSYSTEM: "1",
        GIT_AUTHOR_NAME: "t",
        GIT_AUTHOR_EMAIL: "t@t",
        GIT_COMMITTER_NAME: "t",
        GIT_COMMITTER_EMAIL: "t@t",
    }
    const dog = { dir, checkout, env }
    for (const argv of [["git", "init", "-q"], ["git", "add", "-A"], ["git", "commit", "-q", "-m", "dimos"]]) {
        assertEquals((await sh(checkout, env, ...argv)).code, 0)
    }
    // the switch dir as setup installs it, the board paths moved under the fake dog
    const moved = (path: string) => `${dir}${path}`
    Deno.mkdirSync(moved(SWITCH_DIR), { recursive: true })
    for (const name of SWITCH_SCRIPTS) {
        Deno.copyFileSync(`${here}board_files/gos/switch/${name}`, moved(`${SWITCH_DIR}/${name}`))
    }
    Deno.writeTextFileSync(
        moved(`${SWITCH_DIR}/config.sh`),
        switchConfig(checkout, password).replaceAll("'/home/user/", `'${dir}/home/user/`).replaceAll(
            "'/var/opt/",
            `'${dir}/var/opt/`,
        ),
    )
    Deno.mkdirSync(moved(SWITCH_CONF.replace(/\/[^/]*$/, "")), { recursive: true })
    Deno.copyFileSync(`${here}board_files/gos/switch/switch.conf`, moved(SWITCH_CONF))
    Deno.mkdirSync(moved(POLICY_DIR), { recursive: true })
    Deno.writeTextFileSync(moved(`${POLICY_DIR}/m20_navi_flat_v4_2.onnx`), "onnx")
    Deno.mkdirSync(moved(STAGED_REVISION.replace(/\/[^/]*$/, "")), { recursive: true })
    Deno.writeTextFileSync(moved(STAGED_REVISION), await stagedRevision(dog))
    // vendor mode: every unit running, NOS's Host beside the bridge
    const ours = [{ board: "NOS", unit: "dimos-host.service" }, { board: "AOS", unit: "m20-camera.service" }]
    for (const u of [...VENDOR_UNITS, ...ours]) {
        Deno.mkdirSync(`${dir}/units/${u.board}`, { recursive: true })
        Deno.writeTextFileSync(`${dir}/units/${u.board}/${u.unit}`, "")
    }
    return dog
}

const script = (dog: Dog, name: string, ...args: string[]) =>
    sh(dog.dir, dog.env, "bash", `${dog.dir}${SWITCH_DIR}/${name}.sh`, ...args)
const log = (dog: Dog) => {
    try {
        return Deno.readTextFileSync(`${dog.dir}/log`).trim().split("\n")
    } catch {
        return []
    }
}
const runArgs = (dog: Dog) => Deno.readTextFileSync(`${dog.dir}/run_args`).trim().split("\n")

Deno.test("switch: config.sh has rust_mode's units but ctrlmcu, in its order, and the run args", () => {
    const config = switchConfig("/var/opt/robot/data/dimos", BOARD_PASSWORD)
    assertEquals(SWITCH_UNITS.length, VENDOR_UNITS.length - 1)
    assert(!config.includes("ctrlmcu"))
    assertStringIncludes(config, `UNITS=(\n${SWITCH_UNITS.map((u) => `    "${u.board} ${u.unit}"`).join("\n")}\n)`)
    assertStringIncludes(config, `CHECKOUT='/var/opt/robot/data/dimos'`)
    assertStringIncludes(config, `--m20controller.policy-dir=${POLICY_DIR}`)
    assertStringIncludes(config, `PW=''\\'''`)
})

Deno.test({
    name:
        "rust_on: stops the vendor units in order (NOS's router in the bridge's place), restarts the Hosts, runs m20 with no premap unless MAP_FILE exists; vendor_on puts it back",
    fn: async () => {
        const dog = await makeDog()
        try {
            const on = await script(dog, "rust_on", "--m20controller.allow-gains=true")
            assertEquals(on.code, 0, on.stdout + on.stderr)
            const bridge = SWITCH_UNITS.findIndex((u) => u.unit === "drdds-zenoh-bridge.service")
            assertEquals(log(dog), [
                "AOS stop m20-camera.service",
                ...SWITCH_UNITS.slice(0, bridge + 1).map((u) => `${u.board} stop ${u.unit}`),
                "NOS stop dimos-host.service",
                "NOS restart dimos-host-router.service",
                ...SWITCH_UNITS.slice(bridge + 1).map((u) => `${u.board} stop ${u.unit}`),
                "AOS restart dimos-host.service",
                "GOS restart dimos-host.service",
            ])
            assert(Deno.statSync(`${dog.dir}/units/AOS/ctrlmcu.service`).isFile, "ctrlmcu was stopped")
            assertEquals(runArgs(dog), ["m20", ...RUST_RUN_ARGS, "--m20controller.allow-gains=true"])

            // a second rust_on while the run is up refuses
            assertEquals((await script(dog, "rust_on")).code, 1)

            Deno.writeTextFileSync(`${dog.dir}/log`, "")
            const off = await script(dog, "vendor_on")
            assertEquals(off.code, 0, off.stdout + off.stderr)
            assertStringIncludes(off.stdout, "not active: none")
            const starts = log(dog)
            const last = SWITCH_UNITS.at(-1)!
            assertEquals(starts[0], `${last.board} start ${last.unit}`)
            assert(
                starts.indexOf("NOS start drdds-zenoh-bridge.service") < starts.indexOf("AOS start rl_deploy.service"),
            )
            assert(
                starts.indexOf("NOS start dimos-host.service") ===
                    starts.indexOf("NOS start drdds-zenoh-bridge.service") + 1,
            )

            // a premap only when MAP_FILE is there
            const conf = `${dog.dir}${SWITCH_CONF}`
            Deno.writeTextFileSync(conf, `MAP_FILE=${dog.dir}/no_such.mcap\n`, { append: true })
            assertEquals((await script(dog, "rust_on")).code, 0)
            assert(!runArgs(dog).some((arg) => arg.startsWith("--premapmodule.map-file")))
            assertEquals((await script(dog, "vendor_on")).code, 0)
            Deno.writeTextFileSync(`${dog.dir}/premap.mcap`, "mcap")
            Deno.writeTextFileSync(conf, `MAP_FILE=${dog.dir}/premap.mcap\n`, { append: true })
            assertEquals((await script(dog, "rust_on")).code, 0)
            assertEquals(runArgs(dog).at(-1), `--premapmodule.map-file=${dog.dir}/premap.mcap`)
            assertEquals((await script(dog, "vendor_on")).code, 0)
        } finally {
            Deno.removeSync(dog.dir, { recursive: true })
        }
    },
})

Deno.test("rust_on refuses: a standing dog, a checkout changed since it was staged, no policies on AOS", async () => {
    const dog = await makeDog()
    try {
        const refused = async (why: string, env: Record<string, string> = {}) => {
            const out = await sh(dog.dir, { ...dog.env, ...env }, "bash", `${dog.dir}${SWITCH_DIR}/rust_on.sh`)
            assertEquals(out.code, 1, out.stdout)
            assertStringIncludes(out.stdout, why)
            assertEquals(log(dog), [], "it changed something")
        }
        await refused("the dog isn't down", { FAKE_MOTION: "stand" })
        Deno.writeTextFileSync(`${dog.checkout}/README.md`, "dimos, edited\n")
        await refused("changed since it was staged")
        // staged with the edit: fine again, as far as the revision goes
        Deno.writeTextFileSync(`${dog.dir}${STAGED_REVISION}`, await stagedRevision(dog))
        Deno.removeSync(`${dog.dir}${POLICY_DIR}/m20_navi_flat_v4_2.onnx`)
        await refused("no walking policies")
    } finally {
        Deno.removeSync(dog.dir, { recursive: true })
    }
})

Deno.test("gos/rust-switch: installs the scripts and config.sh, writes switch.conf only once, the revert keeps it", async () => {
    const root = Deno.makeTempDirSync({ prefix: "m20switchstep-" })
    const step = async (mode: string) => {
        const out = await sh(
            root,
            { M20_TEST_ROOT: root, NO_COLOR: "1", PATH: Deno.env.get("PATH")! },
            Deno.execPath(),
            "run",
            "-A",
            "--unstable-net",
            MAIN,
            "board-step",
            "gos/rust-switch",
            mode,
        )
        const line = out.stdout.split("\n").reverse().find((l) => l.startsWith("M20TOOL "))
        assert(line, out.stderr)
        const result = JSON.parse(line.slice(8))
        assert(!result.error, result.error)
        return result.todos as string[]
    }
    try {
        Deno.mkdirSync(`${root}/home/user`, { recursive: true })
        assertEquals((await step("check")).length, SWITCH_SCRIPTS.length + 2)
        await step("apply")
        assertEquals(await step("check"), [])
        assertEquals(Deno.statSync(`${root}${SWITCH_DIR}/rust_on.sh`).mode! & 0o777, 0o755)
        Deno.writeTextFileSync(`${root}${SWITCH_CONF}`, "MAP_FILE=/mine.mcap\n")
        await step("apply")
        assertEquals(await step("check"), [])
        assertEquals(Deno.readTextFileSync(`${root}${SWITCH_CONF}`), "MAP_FILE=/mine.mcap\n")
        await step("revert")
        assertEquals(await step("revert-check"), [])
        assertEquals(Deno.readTextFileSync(`${root}${SWITCH_CONF}`), "MAP_FILE=/mine.mcap\n")
    } finally {
        Deno.removeSync(root, { recursive: true })
    }
})

Deno.test("rust_on / vendor_on: sudo on every board gets the board password: the default, setup's --board-password in config.sh, or M20_BOARD_PASSWORD", async () => {
    const odd = `p"a$s 'w\\d`
    const sudoGot = (dog: Dog) => [...new Set(Deno.readTextFileSync(`${dog.dir}/sudo_stdin`).trim().split("\n"))]
    for (
        const [configured, env, expected] of [
            [BOARD_PASSWORD, {}, BOARD_PASSWORD],
            [odd, {}, odd],
            [BOARD_PASSWORD, { M20_BOARD_PASSWORD: odd }, odd],
        ] as const
    ) {
        const dog = await makeDog(configured)
        try {
            const on = await sh(dog.dir, { ...dog.env, ...env }, "bash", `${dog.dir}${SWITCH_DIR}/rust_on.sh`)
            assertEquals(on.code, 0, on.stdout + on.stderr)
            assertEquals(sudoGot(dog), [expected])
            // and the sudo'd commands ran (NOS's handler stopped)
            assert(![...Deno.readDirSync(`${dog.dir}/units/NOS`)].some((e) => e.name === "handler.service"))
        } finally {
            Deno.removeSync(dog.dir, { recursive: true })
        }
    }
})
