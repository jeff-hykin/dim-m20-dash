// network-safety's Wi-Fi Direct rule: a client on a group (a Desktop's count over the LAN, or the stations of this
// board's no-dongle group) counts as someone connected and holds wlan0 as it is; a silent, stale or empty answer counts as nobody.
// The script runs on fake nmcli / iw / tailscale / ap_start against a fake Desktop.
import { assert } from "@std/assert"

const SCRIPT = new URL("./board_files/aos/network_safety_main.js", import.meta.url).pathname

const FAKES: Record<string, string> = {
    ap_start: `#!/bin/sh
echo myap50G > $NS_STATE/conn; echo "ap_start" >> $NS_STATE/events
`,
    // NS_P2P_STATIONS set: the no-dongle group (group.json names p2p0) is up with that many stations
    iw: `#!/bin/bash
if [ "$*" = "dev p2p0 info" ] && [ -n "$NS_P2P_STATIONS" ]; then printf 'Interface p2p0\\n\\ttype P2P-GO\\n'; fi
if [ "$*" = "dev p2p0 station dump" ]; then for ((i = 1; i <= NS_P2P_STATIONS; i++)); do echo "Station 02:00:00:00:00:0$i (on p2p0)"; done; fi
exit 0
`,
    nmcli: `#!/bin/bash
D=$NS_STATE; conn=$(cat $D/conn 2>/dev/null); args="$*"
case "$args" in
  *"device show"*) if [ -n "$conn" ]; then echo "100 (connected)"; echo "$conn"; else echo "30 (disconnected)"; echo ""; fi ;;
  *"wifi list"*) echo "70:5180 MHz::OpenNet" ;;
  *"connection show"*) echo "myap50G:802-11-wireless" ;;
  *"wifi connect"*) echo "$4" > $D/conn; echo "joined $4" >> $D/events ;;
  *"connection down"*|*"device disconnect"*) : > $D/conn; echo "down" >> $D/events ;;
esac
`,
    tailscale: `#!/bin/sh
echo '{"BackendState":"Running","Self":{"Online":true}}'
`,
}

/** A fake Desktop's /net/wifi_direct/clients; `answer` is read per request (null = a 500) */
function fakeDesktop(answer: () => Record<string, unknown> | null) {
    const server = Deno.serve({ port: 0, hostname: "127.0.0.1", onListen: () => {} }, () => {
        const body = answer()
        return body ? Response.json({ now_ms: Date.now(), group: true, ...body }) : new Response("no", { status: 500 })
    })
    return { server, url: `http://127.0.0.1:${server.addr.port}/gateways/desktop/net/wifi_direct/clients` }
}

/** Runs the loop until `until` holds for its output (or `seconds`); returns the output and the fakes' changes. */
async function runSafety(options: {
    savedMode: string
    // wlan0's connection at the start (myap50G: the hotspot is up, which a --dry-run can't start itself)
    connectedTo?: string
    config?: Record<string, unknown>
    env?: Record<string, string>
    dryRun?: boolean
    seconds: number
    until: (text: string) => boolean
    during?: (text: string) => void
}) {
    const dir = Deno.makeTempDirSync({ prefix: "m20ns-wd-" })
    try {
        Deno.mkdirSync(`${dir}/bin`)
        Deno.mkdirSync(`${dir}/state`)
        if (options.connectedTo) {
            Deno.writeTextFileSync(`${dir}/state/conn`, `${options.connectedTo}\n`)
        }
        if (options.env?.NS_P2P_STATIONS) {
            Deno.writeTextFileSync(
                `${dir}/group.json`,
                JSON.stringify({ ssid: "DIRECT-ab-m20-aos", interface: "p2p0" }),
            )
        }
        for (const [name, text] of Object.entries(FAKES)) {
            Deno.writeTextFileSync(`${dir}/bin/${name}`, text, { mode: 0o755 })
        }
        Deno.writeTextFileSync(
            `${dir}/config.json`,
            JSON.stringify({
                savedMode: options.savedMode,
                apStartCommand: [`${dir}/bin/ap_start`],
                apCheckMinutes: 0.02,
                discoveryMinutes: 0.2,
                joinHoldSeconds: 0.3,
                onlineWaitSeconds: 0.5,
                pollSeconds: 0.1,
                countedInterfaces: ["m20test0"],
                wifiDirectUrls: [],
                groupStateFile: `${dir}/group.json`,
                wifiDirectPollSeconds: 0.1,
                wifiDirectTimeoutSeconds: 1,
                wifiDirectGraceSeconds: 0.5,
                ...options.config,
            }),
        )
        const child = new Deno.Command(Deno.execPath(), {
            args: ["run", "-A", SCRIPT, "run", ...(options.dryRun ? ["--dry-run"] : [])],
            env: {
                PATH: `${dir}/bin:${Deno.env.get("PATH")}`,
                NS_STATE: `${dir}/state`,
                NETWORK_SAFETY_DIR: dir,
                NETWORK_SAFETY_TEST: "1",
                ...options.env,
            },
            stdout: "piped",
            stderr: "piped",
        }).spawn()
        let text = ""
        const stop = () => {
            try {
                child.kill("SIGKILL")
            } catch {
                // already exited
            }
        }
        const deadline = setTimeout(stop, options.seconds * 1000)
        const pump = async (stream: ReadableStream<Uint8Array>) => {
            const decoder = new TextDecoder()
            for await (const chunk of stream) {
                text += decoder.decode(chunk, { stream: true })
                options.during?.(text)
                if (options.until(text)) {
                    stop()
                }
            }
        }
        await Promise.all([pump(child.stdout), pump(child.stderr), child.status])
        clearTimeout(deadline)
        let events = ""
        try {
            events = Deno.readTextFileSync(`${dir}/state/events`)
        } catch {
            // no changes
        }
        return { text, events }
    } finally {
        Deno.removeSync(dir, { recursive: true })
    }
}

const discovery = (text: string) => text.includes("-> wifiInternet.Discovery")

Deno.test("network-safety: a Wi-Fi Direct client keeps the hotspot up like a hotspot station; gone, the 15 min check moves on", async () => {
    let clients = 1
    const desktop = fakeDesktop(() => ({ stations: clients, sessions: 0, updated_ms: Date.now() }))
    try {
        const { text } = await runSafety({
            savedMode: "ap",
            connectedTo: "myap50G",
            dryRun: true,
            config: { wifiDirectUrls: [desktop.url] },
            seconds: 30,
            during: (text) => {
                if (text.split("in use (Wi-Fi Direct client)").length > 2) {
                    clients = 0
                }
            },
            until: discovery,
        })
        assert(text.includes("someone connected: in use (Wi-Fi Direct client), waiting again"), text)
        assert(text.indexOf("in use (Wi-Fi Direct client)") < text.indexOf("nobody connected"), text)
        assert(discovery(text), text)
    } finally {
        await desktop.server.shutdown()
    }
})

Deno.test("network-safety: while a Wi-Fi Direct client drives, Discovery holds wlan0 (no hotspot down, no join); then resumes", async () => {
    let clients = 1
    const desktop = fakeDesktop(() => ({ stations: null, sessions: clients }))
    try {
        const { text, events } = await runSafety({
            savedMode: "wifiInternet",
            config: { wifiDirectUrls: [desktop.url] },
            seconds: 30,
            during: (text) => {
                if (text.includes("holding wlan0") && clients == 1) {
                    // held for a while, then the client leaves
                    setTimeout(() => (clients = 0), 1500)
                    clients = 2
                }
            },
            until: (text) => text.includes("-> wifiInternet.Soft"),
        })
        const beforeResume = text.slice(0, text.indexOf("resuming"))
        assert(text.includes("in use (Wi-Fi Direct client): holding wlan0 as it is"), text)
        assert(!beforeResume.includes("joining") && !beforeResume.includes("WOULD"), text)
        assert(text.indexOf("holding wlan0") < text.indexOf("Wi-Fi Direct client gone: resuming"), text)
        assert(text.includes("joining OpenNet"), text)
        assert(events.includes("joined OpenNet"), events)
    } finally {
        await desktop.server.shutdown()
    }
})

Deno.test("network-safety: no answer, a stale station list or no clients count as nobody (the hotspot check moves on)", async () => {
    const silent = fakeDesktop(() => null)
    const stale = fakeDesktop(() => ({ stations: 1, sessions: 0, updated_ms: Date.now() - 60_000 }))
    const empty = fakeDesktop(() => ({ stations: 0, sessions: 0, updated_ms: Date.now() }))
    try {
        const closed = "http://127.0.0.1:9/gateways/desktop/net/wifi_direct/clients"
        for (const url of [closed, silent.url, stale.url, empty.url]) {
            const { text } = await runSafety({
                savedMode: "ap",
                connectedTo: "myap50G",
                dryRun: true,
                config: { wifiDirectUrls: [url], wifiDirectStaleSeconds: 10 },
                seconds: 20,
                until: discovery,
            })
            assert(!text.includes("in use"), `${url}\n${text}`)
            assert(text.includes("nobody connected") && discovery(text), `${url}\n${text}`)
        }
    } finally {
        await Promise.all([silent.server.shutdown(), stale.server.shutdown(), empty.server.shutdown()])
    }
})

Deno.test("network-safety: a client seen within the grace still counts while the Desktop stops answering, then not", async () => {
    let answering = true
    const desktop = fakeDesktop(() => (answering ? { stations: 1, sessions: 1, updated_ms: Date.now() } : null))
    try {
        const { text } = await runSafety({
            savedMode: "wifiInternet",
            dryRun: true,
            config: { wifiDirectUrls: [desktop.url], wifiDirectGraceSeconds: 1 },
            seconds: 30,
            during: (text) => {
                if (text.includes("holding wlan0")) {
                    answering = false
                }
            },
            until: (text) => text.includes("resuming"),
        })
        assert(text.includes("holding wlan0") && text.includes("Wi-Fi Direct client gone: resuming"), text)
        const heldFor = Date.parse(text.split("\n").find((l) => l.includes("resuming"))!.split(" ")[0]) -
            Date.parse(text.split("\n").find((l) => l.includes("holding wlan0"))!.split(" ")[0])
        assert(heldFor >= 900, `held ${heldFor} ms\n${text}`)
    } finally {
        await desktop.server.shutdown()
    }
})

Deno.test("network-safety: phones on the no-dongle group (this board's own) are Wi-Fi Direct clients too, an empty group isn't", async () => {
    const held = await runSafety({
        savedMode: "ap",
        connectedTo: "myap50G",
        dryRun: true,
        env: { NS_P2P_STATIONS: "1" },
        seconds: 10,
        until: (text) => text.includes("waiting again"),
    })
    assert(held.text.includes("someone connected: in use (Wi-Fi Direct client), waiting again"), held.text)
    assert(held.text.includes('"wifiDirect":1'), held.text)
    const none = await runSafety({
        savedMode: "ap",
        connectedTo: "myap50G",
        dryRun: true,
        env: { NS_P2P_STATIONS: "0" },
        seconds: 20,
        until: discovery,
    })
    assert(!none.text.includes("in use") && discovery(none.text), none.text)
})
