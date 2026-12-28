// network-safety's gos role on fake tools: the uplink state machine (Primary -> Dongle -> Primary, with its hysteresis),
// what it does to routes / Tailscale's rule / DNS in each state, the dongle unplugged, and the secondary verdict.
import { assert, assertEquals } from "@std/assert"

const SCRIPT = new URL("./board_files/aos/network_safety_main.js", import.meta.url).pathname

// every call logged; ping answers unless $FAKE/primary-down exists; ip keeps the default routes in $FAKE/routes
const FAKE = `#!/bin/bash
name=$(basename "$0")
echo "$name $*" >> "$FAKE/log"
case "$name" in
  ping) [ -e "$FAKE/primary-down" ] && exit 1; exit 0 ;;
  ip)
    if [ "$1 $2 $3" = "route show default" ]; then cat "$FAKE/routes" 2>/dev/null; exit 0; fi
    if [ "$1 $2" = "route replace" ]; then shift 2; m="\${@: -1}"; d=$(echo "$*" | sed 's/ metric .*//'); grep -v "^$d metric $m\\$" "$FAKE/routes" > "$FAKE/r" 2>/dev/null; echo "$* " | sed 's/ $//' >> "$FAKE/r"; mv "$FAKE/r" "$FAKE/routes"; exit 0; fi
    if [ "$1 $2" = "route del" ]; then shift 2; grep -vx "$*" "$FAKE/routes" > "$FAKE/r"; mv "$FAKE/r" "$FAKE/routes"; exit 0; fi ;;
  iptables)
    rule="\${*:2}"
    case "$1" in
      -C) grep -qxF "$rule" "$FAKE/rules" 2>/dev/null ;;
      -I) echo "$rule" >> "$FAKE/rules" ;;
      -D) grep -vxF "$rule" "$FAKE/rules" > "$FAKE/x"; mv "$FAKE/x" "$FAKE/rules" ;;
    esac
    exit $? ;;
  resolvectl) [ "$1" = dns ] && [ $# -eq 2 ] && cat "$FAKE/dns-$2" 2>/dev/null; [ "$1" = dns ] && [ $# -gt 2 ] && echo "\${*:3}" > "$FAKE/dns-$2"; [ "$1" = revert ] && rm -f "$FAKE/dns-$2"; exit 0 ;;
  curl) case "$*" in *generate_204*) printf 204 ;; *) printf 200 ;; esac; exit 0 ;;
esac
exit 0
`

const JOINED = { state: "connected", interface: "rtwlan1", ip: "10.10.151.148", dns: ["10.10.128.1"], ssid: "office" }

/**
 * The dongle's driver socket, and the test's clock: the loop asks it `status` once a probe and, on the step clock, no
 * simulated time passes while that ask waits, so `onLoopAsk` looks at (and changes) the world at the same point of
 * every run. It answers a joined station, or (unplugged) closes without an answer, like a driver that isn't there.
 * Asks made while `world.fetching` (the test's own HTTP request, through the tool's handler) are answered right away.
 */
function fakeDongle(path: string, onLoopAsk: () => Promise<void>, world: { unplugged: boolean; fetching: boolean }) {
    const listener = Deno.listen({ transport: "unix", path })
    const answer = async (conn: Deno.UnixConn) => {
        try {
            await conn.read(new Uint8Array(4096))
            if (!world.fetching) {
                await onLoopAsk()
            }
            if (!world.unplugged) {
                await conn.write(new TextEncoder().encode(JSON.stringify({ ok: true, sta: JOINED }) + "\n"))
            }
        } finally {
            conn.close()
        }
    }
    ;(async () => {
        for await (const conn of listener) {
            answer(conn).catch(() => {})
        }
    })()
    return listener
}

Deno.test("network-safety gos: Primary, then the dongle takes over (route, Tailscale, DNS), then back after 6 good probes", async () => {
    const dir = Deno.makeTempDirSync({ prefix: "nsgos-" })
    const read = (name: string) => {
        try {
            return Deno.readTextFileSync(`${dir}/${name}`)
        } catch {
            return ""
        }
    }
    Deno.mkdirSync(`${dir}/bin`)
    for (const tool of ["ping", "ip", "iptables", "resolvectl", "curl", "systemd-notify"]) {
        Deno.writeTextFileSync(`${dir}/bin/${tool}`, FAKE, { mode: 0o755 })
    }
    const port = 20000 + Math.floor(Math.random() * 20000)
    const probeSeconds = 0.3
    const secondaryCacheSeconds = 20
    Deno.writeTextFileSync(
        `${dir}/config.json`,
        JSON.stringify({
            role: "gos",
            // the loopback stands in for the robot's internal network
            internalPrefix: "127.0.0.",
            aosGateway: "127.0.0.2",
            probeSeconds,
            secondaryCacheSeconds,
            stateFile: `${dir}/state.json`,
            controlSocket: `${dir}/control.sock`,
            dongleControl: `${dir}/rtl.sock`,
            statusPort: port,
        }),
    )
    const state = () => JSON.parse(read("state.json") || "{}").state
    const world = { unplugged: false, fetching: false }
    const secondary = async () => {
        world.fetching = true
        try {
            return await (await fetch(`http://127.0.0.1:${port}/secondary`)).json()
        } finally {
            world.fetching = false
        }
    }
    // each phase: when the world looks like `ready`, check it and act (at a loop ask: simulated time stands still)
    let asksUnplugged = 0
    const phases: { what: string; ready: () => boolean; act: () => void | Promise<void> }[] = [
        {
            what: "Primary with the dongle on standby",
            ready: () => state() == "Primary" && read("routes").includes("metric 4000"),
            act: () => {
                assert(read("routes").includes("default via 127.0.0.2 dev lo"), read("routes"))
                assert(read("rules").includes("INPUT -i rtwlan1 -p udp --dport 41641 -j DROP"), read("rules"))
                assertEquals(read("dns-rtwlan1"), "")
                // the path through AOS stops answering: 3 failures -> the dongle carries the default route and Tailscale
                Deno.writeTextFileSync(`${dir}/primary-down`, "")
            },
        },
        {
            what: "Dongle",
            ready: () => state() == "Dongle" && read("routes").includes("default dev rtwlan1 metric 50"),
            act: async () => {
                assert(!read("routes").includes("rtwlan1 metric 4000"), read("routes"))
                assertEquals(read("rules").trim(), "")
                assertEquals(read("dns-rtwlan1").trim(), "10.10.128.1")
                // the secondary verdict over HTTP (what AOS asks before a Wi-Fi change)
                const verdict = await secondary()
                assertEquals([verdict.ok, verdict.internet, verdict.tailscale], [true, true, true])
                // AOS's path is back: only after 6 good probes in a row does it go back
                Deno.removeSync(`${dir}/primary-down`)
            },
        },
        {
            what: "Primary again",
            ready: () => state() == "Primary" && read("routes").includes("rtwlan1 metric 4000"),
            act: () => {
                assert(read("rules").includes("OUTPUT -o rtwlan1 -p udp --sport 41641 -j DROP"))
                assertEquals(read("dns-rtwlan1"), "")
                // unplugged: not a failure, just no second way in
                world.unplugged = true
            },
        },
        {
            what: "the cached verdict expired, unplugged",
            // enough probes (at least probeSeconds of simulated time each) for the last verdict to expire
            ready: () => ++asksUnplugged > Math.ceil((secondaryCacheSeconds + 1) / probeSeconds),
            act: async () => {
                const none = await secondary()
                assertEquals(none.ok, false)
                assert(none.reasons[0].includes("isn't running"), JSON.stringify(none))
                assertEquals(state(), "Primary")
            },
        },
    ]
    let phase = 0
    let failed: unknown = null
    let finish = () => {}
    const finished = new Promise<void>((resolve) => (finish = resolve))
    const onLoopAsk = async () => {
        if (phase >= phases.length || failed) {
            return
        }
        try {
            if (phases[phase].ready()) {
                await phases[phase].act()
                if (++phase == phases.length) {
                    finish()
                }
            }
        } catch (error) {
            failed = error
            finish()
        }
    }
    const dongle = fakeDongle(`${dir}/rtl.sock`, onLoopAsk, world)
    const child = new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", SCRIPT, "run"],
        env: {
            PATH: `${dir}/bin:${Deno.env.get("PATH")}`,
            FAKE: dir,
            NETWORK_SAFETY_DIR: dir,
            NETWORK_SAFETY_TEST: "1",
            // simulated time: it only moves while nothing runs (see the tool); it gives up after 600 s of it
            NETWORK_SAFETY_STEP_CLOCK: "600",
            NO_COLOR: "1",
        },
        stdout: "piped",
        stderr: "piped",
    }).spawn()
    const output = child.output()
    try {
        const exited = await Promise.race([finished.then(() => false), child.status.then(() => true)])
        if (failed) {
            throw failed
        }
        assert(!exited, `the tool stopped before: ${phases[phase]?.what}`)
    } finally {
        try {
            child.kill("SIGKILL")
        } catch {
            // already exited
        }
        const out = new TextDecoder().decode((await output).stdout)
        dongle.close()
        Deno.removeSync(dir, { recursive: true })
        if (!failed && phase == phases.length) {
            const lines = out.split("\n")
            const down = lines.findIndex((l) => l.includes("uplink: Primary -> Dongle"))
            const back = lines.findIndex((l) => l.includes("Dongle -> Primary"))
            assert(down >= 0 && back > down && lines[back].includes("answered 6 in a row"), out)
        }
    }
})

Deno.test("Desktop's config.yaml: networking.fallback is set, replaced and removed, every other line kept", async () => {
    const { withFallbackNote, FALLBACK_NOTE } = await import("./steps.ts")
    const base = "desktop:\n  port: 5555\n# mine\nui:\n  theme: dark\n"
    const set = withFallbackNote(base, FALLBACK_NOTE)
    assertEquals(set, `${base}networking:\n  fallback: ${JSON.stringify(FALLBACK_NOTE)}\n`)
    assertEquals(withFallbackNote(set, FALLBACK_NOTE), set, "setting it again changes nothing")
    const other = "networking:\n  fallback: old\n  extra: 1\ndesktop:\n  port: 1\n"
    assertEquals(withFallbackNote(other, "new"), 'networking:\n  fallback: "new"\n  extra: 1\ndesktop:\n  port: 1\n')
    assertEquals(withFallbackNote(set, null), base)
    assertEquals(withFallbackNote("", "x"), 'networking:\n  fallback: "x"\n')
})

const MAIN = new URL("./main.ts", import.meta.url).pathname
const SYSTEMCTL = `#!/bin/bash
echo "systemctl $*" >> $FAKE/log
unit="\${@: -1}"
case "$1" in
  is-active) [ -f "$FAKE/active-$unit" ];;
  is-enabled) [ -f "$FAKE/enabled-$unit" ] && echo enabled || echo disabled;;
  enable) touch "$FAKE/enabled-$unit"; [ "$2" = --now ] && touch "$FAKE/active-$unit"; true;;
  disable) rm -f "$FAKE/enabled-$unit"; [ "$2" = --now ] && rm -f "$FAKE/active-$unit"; true;;
  start|restart) touch "$FAKE/active-$unit";;
esac
`

async function gosStep(fake: string, mode: string, params: Record<string, unknown>) {
    const child = new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--unstable-net", MAIN, "board-step", "gos/network-safety", mode],
        env: { M20_TEST_ROOT: `${fake}/root`, FAKE: fake, NO_COLOR: "1", PATH: `${fake}/bin:${Deno.env.get("PATH")}` },
        stdin: "piped",
        stdout: "piped",
        stderr: "piped",
    }).spawn()
    const writer = child.stdin.getWriter()
    await writer.write(new TextEncoder().encode(JSON.stringify(params)))
    await writer.close()
    const done = await child.output()
    const line = new TextDecoder().decode(done.stdout).split("\n").reverse().find((l) => l.startsWith("M20TOOL "))
    assert(line, `${mode}: ${new TextDecoder().decode(done.stderr)}`)
    const result = JSON.parse(line.slice(8))
    assert(!result.error, `${mode}: ${result.error}`)
    return result as { todos: string[]; data?: { live?: Record<string, boolean> } }
}

Deno.test("gos/network-safety: installs the tool with role gos in place of aos-uplink, a rerun changes nothing, the revert removes the unit", async () => {
    const fake = Deno.makeTempDirSync({ prefix: "nsgosstep-" })
    const root = `${fake}/root`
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
        Deno.mkdirSync(`${root}/etc/systemd/system`, { recursive: true })
        Deno.mkdirSync(`${root}/usr/local/bin`, { recursive: true })
        Deno.mkdirSync(`${root}/home/user/readme/network_safety`, { recursive: true })
        // a GOS from the old setup: aos-uplink, and a config the tool wrote before roles
        Deno.writeTextFileSync(`${root}/etc/systemd/system/aos-uplink.service`, "[Service]\n")
        Deno.writeTextFileSync(`${root}/usr/local/bin/aos-uplink-up`, "#!/bin/sh\n")
        Deno.writeTextFileSync(`${fake}/enabled-aos-uplink.service`, "")
        Deno.writeTextFileSync(`${root}/home/user/readme/network_safety/config.json`, '{"pollSeconds": 5}')
        const binary = new TextEncoder().encode("the compiled tool")
        const sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", binary))].map((b) =>
            b.toString(16).padStart(2, "0")
        ).join("")
        const upload = "/tmp/m20tool-upload-ns"
        Deno.mkdirSync(`${root}/tmp`, { recursive: true })
        Deno.writeFileSync(`${root}${upload}`, binary)
        const params = { networkSafetySha256: sha }

        const before = await gosStep(fake, "check", params)
        assert(before.todos.some((t) => t.includes("role isn't gos")), before.todos.join("\n"))
        assert(before.todos.some((t) => t.includes("aos-uplink.service still there")), before.todos.join("\n"))
        await gosStep(fake, "apply", { ...params, upload, live: before.data!.live })
        assertEquals((await gosStep(fake, "check", params)).todos, [])
        const config = JSON.parse(Deno.readTextFileSync(`${root}/home/user/readme/network_safety/config.json`))
        assertEquals([config.role, config.pollSeconds], ["gos", 5])
        assert(!there("/etc/systemd/system/aos-uplink.service") && !there("/usr/local/bin/aos-uplink-up"))
        const unit = Deno.readTextFileSync(`${root}/etc/systemd/system/network-safety.service`)
        assert(unit.includes("ExecStart=/usr/local/libexec/m20-network-safety run") && !unit.includes("ap_start"), unit)
        let log = Deno.readTextFileSync(`${fake}/log`)
        assert(
            log.includes("systemctl disable aos-uplink.service") &&
                log.includes("systemctl restart network-safety.service"),
            log,
        )

        Deno.removeSync(`${fake}/log`)
        const again = await gosStep(fake, "check", params)
        await gosStep(fake, "apply", { ...params, live: again.data!.live })
        log = Deno.readTextFileSync(`${fake}/log`)
        assert(!/restart|disable/.test(log), log)

        assertEquals((await gosStep(fake, "revert-check", params)).todos.length, 2)
        await gosStep(fake, "revert", params)
        assertEquals((await gosStep(fake, "revert-check", params)).todos, [])
    } finally {
        Deno.removeSync(fake, { recursive: true })
    }
})
