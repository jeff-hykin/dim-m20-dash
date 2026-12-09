// The dimos Host steps (dimos_host.ts, steps.ts "dimos Hosts") against fake GOS, AOS and NOS: the unit files (the
// router's placement, memlock, realtime), NOS's vendor vs rust mode unit choice, and the whole chain (stage on GOS with
// real git and a fake git-lfs / uv, rsync to the boards, a Host unit on each) run 3 times: run 1 converges, runs 2-3
// apply, write and touch nothing; an uncommitted edit in the checkout then restages, resyncs and restarts every Host.
import { assert, assertEquals, assertStringIncludes } from "@std/assert"
import { DEFAULT_PLACEMENT, hostParamsFrom, hostUnits, nosHostShell } from "./dimos_host.ts"
import { venvPython } from "./steps.ts"

const here = new URL(".", import.meta.url).pathname
const MAIN = `${here}main.ts`

Deno.test("units: NOS's router on cores 0-3 (CPUAffinity= and HOST__CPUS, its fragments 0-3) at nice 0 with 4 rx threads, every Host LimitMEMLOCK=infinity and realtime", () => {
    const nos = hostUnits("nos", {})
    const router = nos["dimos-host-router.service"]
    for (
        const line of [
            "Conflicts=dimos-host.service",
            "ExecStart=/var/opt/robot/data/dimos_host/.venv/bin/dimos host start --foreground",
            "Environment=HOST__LISTEN=tcp/127.0.0.1:7447,tcp/10.21.31.106:7447,tcp/10.21.33.106:7448",
            "Environment=HOST__NAME=nos HOST__TAGS=board=nos,m20 HOST__CONNECT=tcp/10.21.31.104:7447 HOST__AUTODISCOVERY=false HOST__GOSSIP=false",
            "CPUAffinity=0-3",
            "Environment=HOST__CPUS=0-3",
            "Environment=HOST__FRAGMENT_CPUS=0-3",
            "Nice=0",
            "Environment=ZENOH_RUNTIME=(rx:(worker_threads:4))",
        ]
    ) {
        assert(router.split("\n").includes(line), `router: ${line}\n${router}`)
    }
    const vendor = nos["dimos-host.service"]
    for (
        const line of [
            "Conflicts=dimos-host-router.service",
            "Environment=HOST__LISTEN=tcp/127.0.0.1:7448,tcp/10.21.31.106:7448,tcp/10.21.33.106:7448",
            "Environment=HOST__CPUS=0-3",
            "Nice=10",
        ]
    ) {
        assert(vendor.split("\n").includes(line), `vendor: ${line}\n${vendor}`)
    }
    assert(!vendor.includes("ZENOH_RUNTIME"))
    const aos = hostUnits("aos", {})["dimos-host.service"]
    assertStringIncludes(aos, "Environment=HOST__LISTEN=tcp/127.0.0.1:7447,tcp/10.21.33.103:7447\n")
    assertStringIncludes(aos, "HOST__CONNECT=tcp/10.21.33.106:7448 ")
    assertStringIncludes(aos, "Environment=HOST__CPUS=1-3\n")
    const gos = hostUnits("gos", { dimosCheckout: "/home/user/dimos" })["dimos-host.service"]
    assertStringIncludes(gos, "WorkingDirectory=/home/user/dimos\n")
    assertStringIncludes(gos, "Environment=HOST__LISTEN=tcp/127.0.0.1:7447,tcp/10.21.31.104:7447\n")
    assertStringIncludes(gos, "Environment=HOST__CPUS=0-7\n")
    for (const text of [router, vendor, aos, gos]) {
        // CPUAffinity= (any dimos) on the same cores as HOST__CPUS (a dimos with jeff/feat/host_cpus)
        const cpus = text.match(/^Environment=HOST__CPUS=(.+)$/m)?.[1]
        assert(cpus && text.split("\n").includes(`CPUAffinity=${cpus}`), text)
        for (
            const line of [
                "LimitMEMLOCK=infinity",
                "AmbientCapabilities=CAP_NET_RAW CAP_SYS_NICE",
                "LimitRTPRIO=99",
                "SupplementaryGroups=dialout video",
            ]
        ) {
            assert(text.split("\n").includes(line), line)
        }
    }
})

Deno.test("units: the placement flags override the defaults (dimSLAM on GOS: its Host off 4-5)", () => {
    const params = hostParamsFrom({
        hostCpus: ["gos=0-3,6-7", "nos-router=6-7"],
        hostFragmentCpus: ["aos=1-3"],
        hostNice: ["nos-router=-5"],
        routerRxThreads: 2,
    })
    assertStringIncludes(hostUnits("gos", params)["dimos-host.service"], "Environment=HOST__CPUS=0-3,6-7\n")
    assertStringIncludes(hostUnits("aos", params)["dimos-host.service"], "Environment=HOST__FRAGMENT_CPUS=1-3\n")
    const router = hostUnits("nos", params)["dimos-host-router.service"]
    for (
        const line of [
            "CPUAffinity=6-7",
            "Environment=HOST__CPUS=6-7",
            "Nice=-5",
            "Environment=ZENOH_RUNTIME=(rx:(worker_threads:2))",
        ]
    ) {
        assert(router.split("\n").includes(line), line)
    }
    // the rest stays the default
    assertStringIncludes(hostUnits("nos", params)["dimos-host.service"], `HOST__CPUS=${DEFAULT_PLACEMENT.nos.cpus}\n`)
    let threw = false
    try {
        hostParamsFrom({ hostCpus: ["router=6"] })
    } catch {
        threw = true
    }
    assert(threw, "an unknown Host name is refused")
})

// systemd as files: $FAKE_STATE/{enabled,active,masked}/<unit>; "R ..." reads, "W ..." writes in $FAKE_LOG
const SYSTEMCTL = `#!/bin/bash
S=$FAKE_STATE; mkdir -p $S/enabled $S/active $S/masked
[ "$1" = "-q" ] && shift
cmd=$1; shift
case "$cmd" in
  is-enabled) echo "R systemctl is-enabled $*" >> $FAKE_LOG
    [ -e "$S/masked/$1" ] && { echo masked; exit 1; }; [ -e "$S/enabled/$1" ] && { echo enabled; exit 0; }; echo disabled; exit 1 ;;
  is-active) echo "R systemctl is-active $*" >> $FAKE_LOG; u="\${@: -1}"; [ -e "$S/active/$u" ] && exit 0; exit 3 ;;
esac
echo "W systemctl $cmd $*" >> $FAKE_LOG
now=""; [ "$1" = "--now" ] && { now=1; shift; }
case "$cmd" in
  enable) touch "$S/enabled/$1"; [ -n "$now" ] && touch "$S/active/$1" ;;
  disable) rm -f "$S/enabled/$1"; [ -n "$now" ] && rm -f "$S/active/$1" ;;
  start|restart) touch "$S/active/$1"
    case "$1" in dimos-host.service) rm -f "$S/active/dimos-host-router.service" ;; dimos-host-router.service) rm -f "$S/active/dimos-host.service" ;; esac ;;
  stop) rm -f "$S/active/$1" ;;
esac
exit 0
`
// git-lfs: clean turns a real file into its pointer, smudge leaves pointers (GIT_LFS_SKIP_SMUDGE), pull fills the M20
// assets' pointers from $FAKE_LFS/<oid>
const GIT_LFS = `#!/bin/bash
sha() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
case "$1" in
  clean) t=$(mktemp); cat > "$t"
    if head -c 40 "$t" | grep -q '^version https://git-lfs'; then cat "$t"; else printf 'version https://git-lfs.github.com/spec/v1\\noid sha256:%s\\nsize %s\\n' "$(sha "$t")" "$(wc -c < "$t" | tr -d ' ')"; fi
    rm -f "$t" ;;
  smudge) cat ;;
  pull) echo "W git-lfs $*" >> $FAKE_LOG
    for f in $(grep -rl '^version https://git-lfs' dimos/robot/deeprobotics/m20/assets); do cp "$FAKE_LFS/$(sed -n 's/^oid sha256://p' "$f")" "$f"; done ;;
esac
`
// uv: sync builds a venv with uv.lock's zenoh (no direct_url); pip install eclipse-zenoh==<v> puts that one in its place
const UV = `#!/bin/bash
echo "W uv $*" >> $FAKE_LOG
[ "$1" = --directory ] && { d=$2; shift 2; }
case "$1" in
  sync) v=$(sed -n '/^name = "eclipse-zenoh"$/{n;s/^version = "\\(.*\\)"$/\\1/p;}' "$d/uv.lock")
    rm -rf "$d"/.venv/lib/python3.10/site-packages/eclipse_zenoh-*.dist-info
    mkdir -p "$d/.venv/bin" "$d/.venv/lib/python3.10/site-packages/eclipse_zenoh-$v.dist-info" "$UV_CACHE_DIR"
    printf '#!/bin/sh\\n' > "$d/.venv/bin/dimos" ;;
  pip) spec="\${@: -1}"; while [ $# -gt 0 ]; do [ "$1" = --python ] && py=$2; shift; done
    site="$(dirname "$(dirname "$py")")/lib/python3.10/site-packages"; rm -rf "$site"/eclipse_zenoh-*.dist-info
    mkdir -p "$site/eclipse_zenoh-\${spec#eclipse-zenoh==}.dist-info" ;;
esac
`
// GOS's ssh / rsync to AOS (10.21.31.103) and NOS (10.21.31.106): their fake roots
const REMOTE =
    `case "$ip" in 10.21.31.103) root=$FAKE_AOS_ROOT ;; 10.21.31.106) root=$FAKE_NOS_ROOT ;; *) exit 255 ;; esac`
const SSH = `#!/bin/bash
cmd="\${@: -1}"; host="\${@: -2:1}"; ip="\${host#*@}"
${REMOTE}
[ "$cmd" = true ] && { echo "R ssh $ip true" >> $FAKE_LOG; exit 0; }
echo "W ssh $ip $cmd" >> $FAKE_LOG; cat > /dev/null
mkdir -p "$root/var/opt/robot/data/dimos_host" "$root/home/user/.local/bin" "$root/home/user/.local/share/uv/python"
`
const RSYNC = `#!/bin/bash
dry=""; del=""; args=()
while [ $# -gt 0 ]; do case "$1" in -a|--itemize-changes) ;; --dry-run) dry=1 ;; --delete) del=1 ;; -e|--exclude) shift ;; *) args+=("$1") ;; esac; shift; done
src="\${args[0]%/}"; spec="\${args[1]#*@}"; ip="\${spec%%:*}"; path="\${spec#*:}"; path="\${path%/}"
${REMOTE}
case "$path" in /*) ;; *) path="/home/user/$path" ;; esac
dst="$root$path"
if [ -n "$dry" ]; then echo "R rsync $path" >> $FAKE_LOG; diff -r "$src" "$dst" >/dev/null 2>&1 || echo ">f+++++++++ $path"; exit 0; fi
echo "W rsync $ip:$path" >> $FAKE_LOG
if [ -d "$src" ]; then [ -n "$del" ] && rm -rf "$dst"; mkdir -p "$dst"; cp -Rp "$src/." "$dst/"; else mkdir -p "$(dirname "$dst")"; cp -p "$src" "$dst"; fi
`
const SSH_KEYGEN = `#!/bin/bash
echo "W ssh-keygen $*" >> $FAKE_LOG
f=""; while [ $# -gt 0 ]; do [ "$1" = -f ] && f="$2"; shift; done
echo private > "$f"; echo "ssh-ed25519 AAAAgos user@gos" > "$f.pub"
`

type Board = { name: string; root: string; state: string; log: string }
const CHECKOUT = "/var/opt/robot/data/dimos"
const LOCK =
    '[[package]]\nname = "eclipse-zenoh"\nversion = "1.10.1"\nsource = { registry = "https://pypi.org/simple" }\n'
const SITE = ".venv/lib/python3.10/site-packages"
const exists = (path: string) => {
    try {
        Deno.statSync(path)
        return true
    } catch {
        return false
    }
}
/** a venv's eclipse-zenoh: its dist-info names, and whether one came from a local wheel */
const zenohIn = (venv: string) =>
    [...Deno.readDirSync(`${venv}/${SITE}`)].filter((e) => e.name.startsWith("eclipse_zenoh-")).map((e) =>
        `${e.name}${exists(`${venv}/${SITE}/${e.name}/direct_url.json`) ? " (local wheel)" : ""}`
    )
const MESH = "dimos/robot/deeprobotics/m20/assets/meshes/base_link.usdc"
const MESH_BYTES = "PXR-USDC real mesh bytes\n"

function makeBoard(dir: string, name: string): Board {
    const board = { name, root: `${dir}/${name}`, state: `${dir}/${name}-state`, log: `${dir}/${name}.log` }
    Deno.mkdirSync(`${board.root}/home/user`, { recursive: true })
    Deno.mkdirSync(board.state, { recursive: true })
    Deno.writeTextFileSync(board.log, "")
    return board
}

async function sh(cwd: string, env: Record<string, string>, ...argv: string[]) {
    const out = await new Deno.Command(argv[0], { args: argv.slice(1), cwd, env, stdout: "piped", stderr: "piped" })
        .output()
    assert(out.success, `${argv.join(" ")}: ${new TextDecoder().decode(out.stderr)}`)
    return new TextDecoder().decode(out.stdout)
}

/** every file under `root`: path -> size and mtime */
function snapshot(root: string, prefix: string, dir = root, out = new Map<string, string>()) {
    for (const entry of Deno.readDirSync(dir)) {
        const path = `${dir}/${entry.name}`
        const info = Deno.lstatSync(path)
        if (info.isDirectory) {
            snapshot(root, prefix, path, out)
        } else {
            out.set(`${prefix}${path.slice(root.length)}`, `${info.size} ${info.mtime?.getTime()}`)
        }
    }
    return out
}

Deno.test({
    name:
        "dimos Hosts 3 times: run 1 stages, syncs and starts every Host; runs 2-3 do nothing; a checkout edit restarts them all",
    fn: async () => {
        const dir = Deno.makeTempDirSync({ prefix: "m20hosts-" })
        try {
            const bin = `${dir}/bin`
            Deno.mkdirSync(bin)
            for (
                const [name, text] of Object.entries({
                    systemctl: SYSTEMCTL,
                    "git-lfs": GIT_LFS,
                    ssh: SSH,
                    rsync: RSYNC,
                    "ssh-keygen": SSH_KEYGEN,
                })
            ) {
                Deno.writeTextFileSync(`${bin}/${name}`, text, { mode: 0o755 })
            }
            const [gos, aos, nos] = ["GOS", "AOS", "NOS"].map((name) => makeBoard(dir, name))
            const gitEnv = {
                PATH: `${bin}:${Deno.env.get("PATH")}`,
                GIT_CONFIG_GLOBAL: "/dev/null",
                GIT_CONFIG_NOSYSTEM: "1",
                HOME: dir,
            }
            // GOS: uv and its Python, and a dimos checkout whose mesh is a git-lfs pointer
            Deno.mkdirSync(`${gos.root}/home/user/.local/bin`, { recursive: true })
            Deno.writeTextFileSync(`${gos.root}/home/user/.local/bin/uv`, UV, { mode: 0o755 })
            Deno.mkdirSync(`${gos.root}/home/user/.local/share/uv/python/cpython-3.10/bin`, { recursive: true })
            Deno.writeTextFileSync(`${gos.root}/home/user/.local/share/uv/python/cpython-3.10/bin/python3`, "py")
            const src = `${gos.root}${CHECKOUT}`
            Deno.mkdirSync(`${src}/dimos/robot/deeprobotics/m20/assets/meshes`, { recursive: true })
            Deno.mkdirSync(`${dir}/lfs`)
            Deno.writeTextFileSync(`${src}/${MESH}`, MESH_BYTES)
            Deno.writeTextFileSync(`${src}/.gitattributes`, "*.usdc filter=lfs diff=lfs merge=lfs -text\n")
            Deno.writeTextFileSync(`${src}/README.md`, "dimos\n")
            Deno.writeTextFileSync(`${src}/.gitignore`, ".venv/\n")
            Deno.writeTextFileSync(`${src}/uv.lock`, LOCK)
            await sh(src, gitEnv, "git", "init", "-q")
            for (
                const [key, value] of [
                    ["filter.lfs.clean", "git-lfs clean -- %f"],
                    ["filter.lfs.smudge", "git-lfs smudge -- %f"],
                    ["filter.lfs.required", "true"],
                    ["user.name", "t"],
                    ["user.email", "t@t"],
                ]
            ) {
                await sh(src, gitEnv, "git", "config", key, value)
            }
            await sh(src, gitEnv, "git", "add", "-A")
            await sh(src, gitEnv, "git", "commit", "-q", "-m", "dimos")
            // the store holds the real mesh, the checkout the pointer (as a clone without `git lfs pull` has it)
            const pointer = await sh(src, gitEnv, "git", "show", `HEAD:${MESH}`)
            Deno.writeTextFileSync(`${dir}/lfs/${pointer.match(/oid sha256:(\w+)/)![1]}`, MESH_BYTES)
            Deno.writeTextFileSync(`${src}/${MESH}`, pointer)
            Deno.mkdirSync(`${src}/.venv/bin`, { recursive: true })
            Deno.writeTextFileSync(`${src}/.venv/bin/dimos`, "#!/bin/sh\n")
            // an older setup's patched zenoh in the checkout's venv
            const patched = `${src}/${SITE}/eclipse_zenoh-1.10.2.dist-info`
            Deno.mkdirSync(patched, { recursive: true })
            Deno.writeTextFileSync(`${patched}/direct_url.json`, '{"url": "file:///tmp/eclipse_zenoh-1.10.2.whl"}')
            // an uncommitted change rides along
            Deno.writeTextFileSync(`${src}/README.md`, "dimos, edited\n")

            const params = {}
            const envOf = (board: Board) => ({
                ...gitEnv,
                M20_TEST_ROOT: board.root,
                FAKE_STATE: board.state,
                FAKE_LOG: board.log,
                FAKE_LFS: `${dir}/lfs`,
                FAKE_AOS_ROOT: aos.root,
                FAKE_NOS_ROOT: nos.root,
                NO_COLOR: "1",
            })
            const step = async (board: Board, id: string, mode: "check" | "apply", input: Record<string, unknown>) => {
                const child = new Deno.Command(Deno.execPath(), {
                    args: ["run", "-A", "--unstable-net", MAIN, "board-step", id, mode],
                    env: envOf(board),
                    stdin: "piped",
                    stdout: "piped",
                    stderr: "piped",
                }).spawn()
                const writer = child.stdin.getWriter()
                await writer.write(new TextEncoder().encode(JSON.stringify(input)))
                await writer.close()
                const out = await child.output()
                const text = new TextDecoder().decode(out.stdout)
                const line = text.split("\n").reverse().find((l) => l.startsWith("M20TOOL "))
                assert(line, `${id} ${mode}: ${text}${new TextDecoder().decode(out.stderr)}`)
                const result = JSON.parse(line.slice(8))
                assert(!result.error, `${id} ${mode}: ${result.error}`)
                return result as { todos: string[]; data?: { gosKey?: string; missing?: string } }
            }
            const nosShell = async (mode: "check" | "apply") => {
                const out = await sh(dir, envOf(nos), "sh", "-c", nosHostShell(mode, params, nos.root))
                assert(!out.split("\n").some((l) => l.startsWith("missing ")), out)
                return out.split("\n").filter((l) => l.startsWith("todo ")).map((l) => l.slice(5))
            }

            let gosKey: string | undefined
            const plan: [Board, string, () => Record<string, unknown>][] = [
                [gos, "gos/dimos-host-stage", () => params],
                [gos, "gos/user-key", () => ({})],
                [aos, "aos/trust-gos", () => ({ gosKey })],
                [gos, "gos/dimos-host-sync", () => params],
                [gos, "gos/dimos-host", () => params],
                [aos, "aos/dimos-host", () => params],
            ]
            const runOnce = async (run: number) => {
                for (const board of [gos, aos, nos]) {
                    Deno.writeTextFileSync(board.log, "")
                }
                const applied: string[] = []
                for (const [board, id, input] of plan) {
                    const checked = await step(board, id, "check", input())
                    gosKey ??= checked.data?.gosKey
                    if (checked.todos.length) {
                        applied.push(id)
                        await step(board, id, "apply", input())
                        const after = await step(board, id, "check", input())
                        gosKey ??= after.data?.gosKey
                        assertEquals(after.todos, [], `run ${run}: ${id} didn't converge`)
                    }
                }
                if ((await nosShell("check")).length) {
                    applied.push("nos/dimos-host")
                    await nosShell("apply")
                    assertEquals(await nosShell("check"), [], `run ${run}: nos/dimos-host didn't converge`)
                }
                const writes = [gos, aos, nos].flatMap((board) =>
                    Deno.readTextFileSync(board.log).split("\n").filter((l) => l.startsWith("W ")).map((l) =>
                        `${board.name}: ${l}`
                    )
                )
                const files = new Map([
                    ...snapshot(gos.root, "GOS"),
                    ...snapshot(aos.root, "AOS"),
                    ...snapshot(nos.root, "NOS"),
                ])
                return { applied, writes, files }
            }

            const first = await runOnce(1)
            assertEquals(first.applied, [...plan.map(([, id]) => id), "nos/dimos-host"])
            // the boards got the real mesh, uv.lock's zenoh and the uncommitted change; NOS (bridge not running) the router
            for (const board of [aos, nos]) {
                const dest = `${board.root}/var/opt/robot/data/dimos_host`
                assertEquals(Deno.readTextFileSync(`${dest}/${MESH}`), MESH_BYTES)
                assertEquals(Deno.readTextFileSync(`${dest}/README.md`), "dimos, edited\n")
                assertEquals(zenohIn(dest), ["eclipse_zenoh-1.10.1.dist-info"])
                assert(Deno.statSync(`${board.root}/home/user/.local/share/uv/python/cpython-3.10/bin/python3`).isFile)
            }
            assertEquals(Deno.readTextFileSync(`${src}/${MESH}`), MESH_BYTES)
            assertEquals(zenohIn(src), ["eclipse_zenoh-1.10.1.dist-info"], "the patched wheel is still in the checkout")
            const writes = (board: Board) =>
                first.writes.filter((l) => l.startsWith(`${board.name}: W systemctl`)).map((l) => l.split(": ")[1])
            assertEquals(writes(aos), [
                "W systemctl daemon-reload ",
                "W systemctl enable dimos-host.service",
                "W systemctl restart dimos-host.service",
            ])
            assertEquals(writes(nos), [
                "W systemctl daemon-reload ",
                "W systemctl enable dimos-host-router.service",
                "W systemctl restart dimos-host-router.service",
            ])
            const aosUnit = Deno.readTextFileSync(`${aos.root}/etc/systemd/system/dimos-host.service`)
            assertStringIncludes(aosUnit, "Environment=HOST__CPUS=1-3\n")
            assertStringIncludes(
                Deno.readTextFileSync(`${gos.root}/etc/systemd/system/dimos-host.service`),
                `WorkingDirectory=${CHECKOUT}\n`,
            )

            for (let run = 2; run <= 3; run++) {
                const again = await runOnce(run)
                assertEquals(again.applied, [], `run ${run} applied`)
                assertEquals(again.writes, [], `run ${run} ran commands that write`)
                assertEquals([...again.files.entries()], [...first.files.entries()], `run ${run} touched files`)
            }

            // a new uncommitted change: restaged, resynced, every Host restarted on it
            Deno.writeTextFileSync(`${src}/README.md`, "dimos, edited twice\n")
            const changed = await runOnce(4)
            assertEquals(changed.applied, [
                "gos/dimos-host-stage",
                "gos/dimos-host-sync",
                "gos/dimos-host",
                "aos/dimos-host",
                "nos/dimos-host",
            ])
            for (
                const restart of [
                    "GOS: W systemctl restart dimos-host.service",
                    "AOS: W systemctl restart dimos-host.service",
                    "NOS: W systemctl restart dimos-host-router.service",
                ]
            ) {
                assert(changed.writes.includes(restart), `${restart}\n${changed.writes.join("\n")}`)
            }
            assert(!changed.writes.some((l) => l.includes("daemon-reload")), "the units didn't change")
        } finally {
            Deno.removeSync(dir, { recursive: true })
        }
    },
})

Deno.test("NOS: dimos-host beside a running bridge (vendor mode), dimos-host-router once it's stopped (rust mode); the revert removes both", async () => {
    const dir = Deno.makeTempDirSync({ prefix: "m20nos-" })
    try {
        Deno.mkdirSync(`${dir}/bin`)
        Deno.writeTextFileSync(`${dir}/bin/systemctl`, SYSTEMCTL, { mode: 0o755 })
        const root = `${dir}/root`
        const state = `${dir}/state`
        const log = `${dir}/log`
        Deno.mkdirSync(`${root}/var/opt/robot/data/dimos_host/.git`, { recursive: true })
        Deno.mkdirSync(`${state}/active`, { recursive: true })
        Deno.writeTextFileSync(log, "")
        const env = { PATH: `${dir}/bin:${Deno.env.get("PATH")}`, FAKE_STATE: state, FAKE_LOG: log }
        const run = async (mode: Parameters<typeof nosHostShell>[0]) => {
            const out = await sh(dir, env, "sh", "-c", nosHostShell(mode, {}, root))
            return out.split("\n").filter(Boolean)
        }
        const units = (kind: string) => {
            try {
                return [...Deno.readDirSync(`${state}/${kind}`)].map((e) => e.name).sort()
            } catch {
                return []
            }
        }
        // nothing staged yet: skipped
        assertEquals(await run("check"), ["missing nothing staged at /var/opt/robot/data/dimos_host on NOS yet"])
        Deno.writeTextFileSync(`${root}/var/opt/robot/data/dimos_host/.git/m20tool-revision`, "abc123")

        Deno.writeTextFileSync(`${state}/active/drdds-zenoh-bridge.service`, "")
        assertEquals(await run("check"), [
            "todo /etc/systemd/system/dimos-host.service missing or different",
            "todo /etc/systemd/system/dimos-host-router.service missing or different",
            "todo dimos-host.service not enabled",
            "todo dimos-host.service not running",
            "todo dimos-host.service started before the staged revision",
        ])
        await run("apply")
        assertEquals(await run("check"), [])
        assertEquals([units("enabled"), units("active")], [["dimos-host.service"], [
            "dimos-host.service",
            "drdds-zenoh-bridge.service",
        ]])

        // rust mode: the bridge stopped
        Deno.removeSync(`${state}/active/drdds-zenoh-bridge.service`)
        assertEquals(await run("check"), [
            "todo dimos-host-router.service not enabled",
            "todo dimos-host.service enabled (it conflicts with dimos-host-router.service)",
            "todo dimos-host-router.service not running",
        ])
        Deno.writeTextFileSync(log, "")
        await run("apply")
        assertEquals(await run("check"), [])
        assertEquals([units("enabled"), units("active")], [["dimos-host-router.service"], [
            "dimos-host-router.service",
        ]])
        assertEquals(Deno.readTextFileSync(log).split("\n").filter((l) => l.startsWith("W ")), [
            "W systemctl disable dimos-host.service",
            "W systemctl enable dimos-host-router.service",
            "W systemctl restart dimos-host-router.service",
        ])

        assertEquals(await run("revert-check"), [
            "todo /etc/systemd/system/dimos-host.service is there",
            "todo /etc/systemd/system/dimos-host-router.service is there",
        ])
        await run("revert")
        assertEquals(await run("revert-check"), [])
        assertEquals([units("enabled"), units("active")], [[], []])
    } finally {
        Deno.removeSync(dir, { recursive: true })
    }
})

Deno.test("aos/dimos-host: skipped with nothing staged; installs, enables and starts; the revert disables, stops and removes it", async () => {
    const dir = Deno.makeTempDirSync({ prefix: "m20aoshost-" })
    try {
        Deno.mkdirSync(`${dir}/bin`)
        Deno.writeTextFileSync(`${dir}/bin/systemctl`, SYSTEMCTL, { mode: 0o755 })
        const aos = makeBoard(dir, "AOS")
        const env = {
            PATH: `${dir}/bin:${Deno.env.get("PATH")}`,
            M20_TEST_ROOT: aos.root,
            FAKE_STATE: aos.state,
            FAKE_LOG: aos.log,
            NO_COLOR: "1",
        }
        const step = async (mode: string) => {
            const out = await new Deno.Command(Deno.execPath(), {
                args: ["run", "-A", "--unstable-net", MAIN, "board-step", "aos/dimos-host", mode],
                env,
                stdin: "null",
                stdout: "piped",
                stderr: "piped",
            }).output()
            const line = new TextDecoder().decode(out.stdout).split("\n").find((l) => l.startsWith("M20TOOL "))
            assert(line, new TextDecoder().decode(out.stderr))
            const result = JSON.parse(line.slice(8))
            assert(!result.error, result.error)
            return result as { todos: string[]; data?: { missing?: string } }
        }
        assertStringIncludes((await step("check")).data?.missing ?? "", "no staged dimos")
        const dest = `${aos.root}/var/opt/robot/data/dimos_host`
        Deno.mkdirSync(`${dest}/.venv/bin`, { recursive: true })
        Deno.mkdirSync(`${dest}/.git`)
        Deno.writeTextFileSync(`${dest}/.venv/bin/dimos`, "")
        Deno.writeTextFileSync(`${dest}/.git/m20tool-revision`, "abc123")
        assertEquals((await step("check")).todos.length, 4)
        assertEquals((await step("revert-check")).todos, [])
        await step("apply")
        assertEquals((await step("check")).todos, [])
        assertEquals((await step("revert-check")).todos, ["/etc/systemd/system/dimos-host.service is there"])
        await step("revert")
        assertEquals((await step("revert-check")).todos, [])
        await step("revert")
        assertEquals(Deno.readTextFileSync(aos.log).split("\n").filter((l) => l.startsWith("W ")), [
            "W systemctl daemon-reload ",
            "W systemctl enable dimos-host.service",
            "W systemctl restart dimos-host.service",
            "W systemctl disable --now dimos-host.service",
            "W systemctl daemon-reload ",
        ])
    } finally {
        Deno.removeSync(dir, { recursive: true })
    }
})

Deno.test("NOS: dimos-host removes the Host units' drop-ins m20tool didn't write (realtime.conf stays) and prints each one", async () => {
    const dir = Deno.makeTempDirSync({ prefix: "m20nosdrop-" })
    try {
        Deno.mkdirSync(`${dir}/bin`)
        Deno.writeTextFileSync(`${dir}/bin/systemctl`, SYSTEMCTL, { mode: 0o755 })
        const root = `${dir}/root`
        const state = `${dir}/state`
        Deno.mkdirSync(`${root}/var/opt/robot/data/dimos_host/.git`, { recursive: true })
        Deno.writeTextFileSync(`${root}/var/opt/robot/data/dimos_host/.git/m20tool-revision`, "abc123")
        Deno.mkdirSync(`${state}/active`, { recursive: true })
        Deno.writeTextFileSync(`${dir}/log`, "")
        const env = { PATH: `${dir}/bin:${Deno.env.get("PATH")}`, FAKE_STATE: state, FAKE_LOG: `${dir}/log` }
        const run = async (mode: Parameters<typeof nosHostShell>[0]) =>
            (await sh(dir, env, "sh", "-c", nosHostShell(mode, {}, root))).split("\n").filter(Boolean)
        await run("apply")
        assertEquals(await run("check"), [])
        const units = `${root}/etc/systemd/system`
        Deno.mkdirSync(`${units}/dimos-host-router.service.d`)
        Deno.mkdirSync(`${units}/dimos-host.service.d`)
        Deno.writeTextFileSync(
            `${units}/dimos-host-router.service.d/rx.conf`,
            "[Service]\nCPUAffinity=\nCPUAffinity=4-7\n",
        )
        Deno.writeTextFileSync(`${units}/dimos-host-router.service.d/realtime.conf`, "[Service]\nLimitRTPRIO=99\n")
        Deno.writeTextFileSync(`${units}/dimos-host.service.d/old.conf`, "[Service]\nNice=5\n")
        Deno.writeTextFileSync(`${units}/dimos-host.service.d/notes.txt`, "not a drop-in\n")
        assertEquals(await run("check"), [
            "todo /etc/systemd/system/dimos-host.service.d/old.conf: a drop-in m20tool didn't write (removed on apply)",
            "todo /etc/systemd/system/dimos-host-router.service.d/rx.conf: a drop-in m20tool didn't write (removed on apply)",
        ])
        // the plan (a dry run) shows the removal
        assertStringIncludes(nosHostShell("apply", {}), `rm -f "$f"; echo "removed $p"`)
        Deno.writeTextFileSync(`${dir}/log`, "")
        const out = await run("apply")
        assertEquals(out.filter((l) => l.startsWith("removed ")), [
            "removed /etc/systemd/system/dimos-host.service.d/old.conf",
            "removed /etc/systemd/system/dimos-host-router.service.d/rx.conf",
        ])
        assertEquals(await run("check"), [])
        assertEquals(
            [...Deno.readDirSync(`${units}/dimos-host-router.service.d`)].map((e) => e.name),
            ["realtime.conf"],
        )
        assertEquals([...Deno.readDirSync(`${units}/dimos-host.service.d`)].map((e) => e.name), ["notes.txt"])
        // the running Host restarted to drop them
        assertEquals(Deno.readTextFileSync(`${dir}/log`).split("\n").filter((l) => l.startsWith("W ")), [
            "W systemctl daemon-reload ",
            "W systemctl restart dimos-host-router.service",
        ])
    } finally {
        Deno.removeSync(dir, { recursive: true })
    }
})

Deno.test("aos/dimos-host: removes the drop-ins m20tool didn't write (realtime.conf stays), lists them in the check and the apply's output", async () => {
    const dir = Deno.makeTempDirSync({ prefix: "m20aosdrop-" })
    try {
        Deno.mkdirSync(`${dir}/bin`)
        Deno.writeTextFileSync(`${dir}/bin/systemctl`, SYSTEMCTL, { mode: 0o755 })
        const aos = makeBoard(dir, "AOS")
        const env = {
            PATH: `${dir}/bin:${Deno.env.get("PATH")}`,
            M20_TEST_ROOT: aos.root,
            FAKE_STATE: aos.state,
            FAKE_LOG: aos.log,
            NO_COLOR: "1",
        }
        const step = async (mode: string) => {
            const out = await new Deno.Command(Deno.execPath(), {
                args: ["run", "-A", "--unstable-net", MAIN, "board-step", "aos/dimos-host", mode],
                env,
                stdin: "null",
                stdout: "piped",
                stderr: "piped",
            }).output()
            const line = new TextDecoder().decode(out.stdout).split("\n").find((l) => l.startsWith("M20TOOL "))
            assert(line, new TextDecoder().decode(out.stderr))
            const result = JSON.parse(line.slice(8))
            assert(!result.error, result.error)
            return { ...(result as { todos: string[] }), stderr: new TextDecoder().decode(out.stderr) }
        }
        const dest = `${aos.root}/var/opt/robot/data/dimos_host`
        Deno.mkdirSync(`${dest}/.venv/bin`, { recursive: true })
        Deno.mkdirSync(`${dest}/.git`)
        Deno.writeTextFileSync(`${dest}/.venv/bin/dimos`, "")
        Deno.writeTextFileSync(`${dest}/.git/m20tool-revision`, "abc123")
        await step("apply")
        assertEquals((await step("check")).todos, [])
        const dropins = `${aos.root}/etc/systemd/system/dimos-host.service.d`
        Deno.mkdirSync(dropins)
        Deno.writeTextFileSync(`${dropins}/rx.conf`, "[Service]\nCPUAffinity=4-7\n")
        Deno.writeTextFileSync(`${dropins}/realtime.conf`, "[Service]\nLimitRTPRIO=99\n")
        assertEquals((await step("check")).todos, [
            "/etc/systemd/system/dimos-host.service.d/rx.conf: a drop-in m20tool didn't write (removed on apply)",
        ])
        Deno.writeTextFileSync(aos.log, "")
        assertStringIncludes(
            (await step("apply")).stderr,
            "dimos-host: removed /etc/systemd/system/dimos-host.service.d/rx.conf",
        )
        assertEquals((await step("check")).todos, [])
        assertEquals([...Deno.readDirSync(dropins)].map((e) => e.name), ["realtime.conf"])
        assertEquals(Deno.readTextFileSync(aos.log).split("\n").filter((l) => l.startsWith("W ")), [
            "W systemctl daemon-reload ",
            "W systemctl restart dimos-host.service",
        ])
    } finally {
        Deno.removeSync(dir, { recursive: true })
    }
})

Deno.test("venvPython: a staged venv's own Python from its pyvenv.cfg (uv's version_info, venv's version)", () => {
    assertEquals(venvPython("home = /x\nimplementation = CPython\nuv = 0.13.7\nversion_info = 3.12\n"), "3.12")
    assertEquals(venvPython("home = /usr/bin\nversion = 3.10.12\n"), "3.10")
    assertEquals(venvPython(null), null)
})
