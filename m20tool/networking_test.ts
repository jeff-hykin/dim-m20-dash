// `m20tool networking-manager` (DimOS Desktop's override on GOS) end to end against fakes: GOS's command goes over a
// fake ssh to "AOS", whose m20tool reads and drives a fake nmcli (profiles in files), with a fake systemctl for
// network-safety (its stop puts the hotspot up, like its ExecStopPost) and a fake systemd-run. Also the setup step.
import { assert, assertEquals } from "@std/assert"
import { cardName, generationOf, phyCaps, seenSecurity, terseFields } from "./networking.ts"

const here = new URL(".", import.meta.url).pathname
const MAIN = `${here}main.ts`
const NS_SCRIPT = new URL("./board_files/aos/network_safety_main.js", import.meta.url).pathname
const PASSWORD = "hunter2-Sekr3t!"

// a profile is a file of field=value lines in $FAKE/profiles; $FAKE/conn is wlan0's connection; every argv in $FAKE/log
const NMCLI = `#!/bin/bash
S=$FAKE; echo "nmcli $*" >> $S/log
secrets=0; get=0; fields=""
while [ $# -gt 0 ]; do case "$1" in
  -s) secrets=1; shift;; -t) shift;; -e|--wait) shift 2;; -g) get=1; fields=$2; shift 2;; -f) fields=$2; shift 2;; *) break;; esac; done
conn=$(cat $S/conn 2>/dev/null)
val() { grep -m1 "^$2=" "$S/profiles/$1" 2>/dev/null | cut -d= -f2-; }
setf() { grep -v "^$2=" "$S/profiles/$1" > "$S/tmp"; echo "$2=$3" >> "$S/tmp"; mv "$S/tmp" "$S/profiles/$1"; }
case "$1 $2" in
  "device show")
    for f in \${fields//,/ }; do case $f in
      GENERAL.STATE) if [ -n "$conn" ]; then echo "100 (connected)"; else echo "30 (disconnected)"; fi;;
      GENERAL.CONNECTION) echo "$conn";;
      IP4.ADDRESS) if [ "$conn" = myap50G ]; then echo 10.21.41.1/24; elif [ -n "$conn" ]; then echo 10.0.0.9/24; fi;;
    esac; done;;
  "connection show")
    if [ -z "$3" ]; then for p in $S/profiles/*; do echo "$(basename $p):802-11-wireless"; done; exit 0; fi
    [ -e "$S/profiles/$3" ] || { echo "Error: $3 - no such connection profile." >&2; exit 10; }
    for f in \${fields//,/ }; do v=$(val "$3" $f)
      [ "$f" = 802-11-wireless-security.psk ] && [ $secrets = 0 ] && continue
      grep -q "^$f=" "$S/profiles/$3" && { if [ $get = 1 ]; then echo "$v"; else echo "$f:$v"; fi; }; done;;
  "device wifi")
    if [ "$3" = rescan ]; then exit 0; fi
    if [[ $fields == IN-USE* ]]; then cat $S/inuse 2>/dev/null; else cat $S/visible; fi;;
  "connection add")
    shift 2; name=""; ssid=""; extra=()
    while [ $# -gt 0 ]; do case "$1" in con-name) name=$2; shift 2;; ssid) ssid=$2; shift 2;; type|ifname) shift 2;;
      *) extra+=("$1=$2"); shift 2;; esac; done
    printf '%s\\n' "802-11-wireless.ssid=$ssid" "connection.autoconnect-priority=0" "\${extra[@]}" > "$S/profiles/$name";;
  "connection modify")
    name=$3; shift 3; while [ $# -gt 0 ]; do setf "$name" "$1" "$2"; shift 2; done;;
  "connection edit")
    name=$4
    while IFS= read -r line; do echo "edit $line" >> $S/edits
      case "$line" in
        "set "*) kv=\${line#set }; setf "$name" "\${kv%% *}" "\${kv#* }"; setf "$name" 802-11-wireless-security.psk-flags 0;;
        "remove 802-11-wireless-security") grep -v '^802-11-wireless-security' "$S/profiles/$name" > $S/tmp; mv $S/tmp "$S/profiles/$name";;
      esac; done;;
  "connection up")
    name=$3; psk=$(val "$name" 802-11-wireless-security.psk); ssid=$(val "$name" 802-11-wireless.ssid)
    if [ -n "$FAKE_BAD_PSK" ] && [ "$psk" = "$FAKE_BAD_PSK" ]; then
      echo "Error: Connection activation failed: (7) Secrets were required, but not provided." >&2; exit 4; fi
    echo "$name" > $S/conn;;
  "connection delete")
    rm -f "$S/profiles/$3"; if [ "$conn" = "$3" ]; then : > $S/conn; fi;;
esac
`
// network-safety: stopping it puts the hotspot up unless it's up (its ExecStopPost)
const SYSTEMCTL = `#!/bin/bash
S=$FAKE; echo "systemctl $*" >> $S/log
case "$1" in
  is-active) [ "$(cat $S/ns)" = active ];;
  stop) echo inactive > $S/ns; [ "$(cat $S/conn)" = myap50G ] || echo myap50G > $S/conn;;
  start) echo active > $S/ns;;
esac
`
const SYSTEMD_RUN = `#!/bin/bash
echo "systemd-run $*" >> $FAKE/log
while [[ "$1" == -* ]]; do shift; done
exec "$@"
`
const TAILSCALE = `#!/bin/sh
echo '{"BackendState":"Running","Self":{"Online":true}}'
`
// iw: power saving in $FAKE/powersave, a phy like AOS's (P2P-GO, 2.4 and 5 GHz, VHT)
const IW = `#!/bin/bash
echo "iw $*" >> $FAKE/log
case "$1 $3" in
  "dev get") echo "Power save: $(cat $FAKE/powersave)";;
  "dev set") echo "$5" > $FAKE/powersave;;
  "phy info") printf 'Wiphy phy0\\n\\tBand 1:\\n\\t\\tHT Capabilities 0x1862\\n\\tBand 2:\\n\\t\\tHT Capabilities 0x1862\\n\\t\\tVHT Capabilities (0x03c00022):\\n\\tSupported interface modes:\\n\\t\\t * managed\\n\\t\\t * AP\\n\\t\\t * P2P-client\\n\\t\\t * P2P-GO\\n\\tsoftware interface modes (can always be added):\\n';;
esac
`
// a dongle driver from before ctl: its usage, nothing else (it exits before touching the radio)
const OLD_DRIVER = `#!/bin/sh
echo "rtl8851bu $*" >> $FAKE/log
echo "usage: rtl8851bu <scan|connect|run|bench|go> [--config FILE]" >&2; exit 1
`
// a dongle driver with ctl, its own one card
const CTL_DRIVER = `#!/bin/bash
echo "rtl8851bu $*" >> $FAKE/log
[ "$1" = ctl ] || exit 1
case "$2" in
  card) echo '{"id": "usb-90de8062b445", "name": "USB Wi-Fi (RTL8851BU)", "bus": "usb", "modes": ["internet", "direct", "both"], "mode": "both", "mode_settable": true, "power_save": false, "power_save_settable": true}';;
  status) echo '{"connected": true, "internet": null, "kind": "wifi", "ssid": "lab", "ip": "10.0.0.20", "interface": "rtwlan0"}';;
  connect) read pw; echo "$pw" > $FAKE/dongle_pw; echo '{"ip": "10.0.0.20"}';;
  mode|power-save) echo '{}';;
  *) echo "unknown $2" >&2; exit 2;;
esac
`
// GOS -> AOS: the remote command runs here, as on AOS
const SSH = `#!/bin/bash
echo "ssh $*" >> $FAKE/log
if [ -n "$FAKE_SSH_DOWN" ]; then echo "ssh: connect to host 10.21.31.103 port 22: No route to host" >&2; exit 255; fi
while [ $# -gt 0 ]; do case "$1" in -o) shift 2;; -*) shift;; *) shift; break;; esac; done
exec bash -c "$*"
`

type Fake = { dir: string; state: string; root: string; env: Record<string, string> }

function fake(conn: string, profiles: Record<string, string[]>, visible: string[], guarded = false): Fake {
    const dir = Deno.makeTempDirSync({ prefix: "m20net-" })
    const state = `${dir}/state`
    const root = `${dir}/root`
    Deno.mkdirSync(`${dir}/bin`)
    Deno.mkdirSync(`${state}/profiles`, { recursive: true })
    Deno.mkdirSync(`${root}/home/user/readme/network_safety`, { recursive: true })
    const bin = (name: string, text: string) => Deno.writeTextFileSync(`${dir}/bin/${name}`, text, { mode: 0o755 })
    bin("nmcli", NMCLI)
    bin("systemctl", SYSTEMCTL)
    bin("systemd-run", SYSTEMD_RUN)
    bin("tailscale", TAILSCALE)
    bin("ssh", SSH)
    bin("iw", IW)
    bin("m20tool", `#!/bin/sh\nexec ${Deno.execPath()} run -A --unstable-net ${MAIN} "$@"\n`)
    // AOS's network-safety, the real script; no loop runs here, so each request is carried out by the command itself
    Deno.mkdirSync(`${root}/usr/local/libexec`, { recursive: true })
    Deno.writeTextFileSync(
        `${root}/usr/local/libexec/m20-network-safety`,
        `#!/bin/sh\nNETWORK_SAFETY_DIR=${root}/home/user/readme/network_safety exec ${Deno.execPath()} run -A ${NS_SCRIPT} "$@"\n`,
        { mode: 0o755 },
    )
    Deno.writeTextFileSync(`${state}/conn`, `${conn}\n`)
    Deno.writeTextFileSync(`${state}/ns`, "inactive\n")
    Deno.writeTextFileSync(`${state}/log`, "")
    Deno.writeTextFileSync(`${state}/edits`, "")
    Deno.writeTextFileSync(`${state}/visible`, visible.join("\n") + "\n")
    Deno.writeTextFileSync(`${state}/inuse`, " :36:5180 MHz:270 Mbit/s\n*:128:5640 MHz:270 Mbit/s\n")
    Deno.writeTextFileSync(`${state}/powersave`, "off\n")
    // AOS's wlan0 in sysfs: a USB interface the rtl8821cu driver runs
    const usb = `${root}/sys/devices/usb5/5-1/5-1:1.2`
    Deno.mkdirSync(usb, { recursive: true })
    Deno.mkdirSync(`${root}/sys/bus/usb/drivers/rtl8821cu`, { recursive: true })
    Deno.mkdirSync(`${root}/sys/class/net/wlan0/phy80211`, { recursive: true })
    Deno.symlinkSync(`${root}/sys/bus/usb`, `${usb}/subsystem`)
    Deno.symlinkSync(`${root}/sys/bus/usb/drivers/rtl8821cu`, `${usb}/driver`)
    Deno.symlinkSync(usb, `${root}/sys/class/net/wlan0/device`)
    Deno.writeTextFileSync(`${root}/sys/class/net/wlan0/address`, "88:49:2d:1d:4e:aa\n")
    Deno.writeTextFileSync(`${root}/sys/devices/usb5/5-1/manufacturer`, "Realtek\n")
    Deno.writeTextFileSync(`${root}/sys/devices/usb5/5-1/product`, "802.11ac NIC\n")
    Deno.writeTextFileSync(`${root}/sys/class/net/wlan0/phy80211/name`, "phy0\n")
    const all = { myap50G: ["802-11-wireless.ssid=CA9B_NO.943_5G"], ...profiles }
    for (const [name, lines] of Object.entries(all)) {
        Deno.writeTextFileSync(`${state}/profiles/${name}`, lines.join("\n") + "\n")
    }
    Deno.writeTextFileSync(
        `${root}/home/user/readme/network_safety/config.json`,
        JSON.stringify({
            savedMode: "wifiInternet",
            apConnection: "myap50G",
            iface: "wlan0",
            joinTimeoutSeconds: 30,
            guardWlanChanges: guarded,
            stateFile: `${dir}/ns-state.json`,
            controlSocket: `${dir}/ns.sock`,
            // nothing answers here: GOS's verdict is "no second way in"
            gosStatusUrl: "http://127.0.0.1:9",
        }),
    )
    return {
        dir,
        state,
        root,
        env: { PATH: `${dir}/bin:${Deno.env.get("PATH")}`, M20_TEST_ROOT: root, FAKE: state, NO_COLOR: "1" },
    }
}

/** the manager as Desktop runs it on GOS */
async function manager(f: Fake, args: string[], stdin = "", env: Record<string, string> = {}) {
    const child = new Deno.Command(Deno.execPath(), {
        args: ["run", "-A", "--unstable-net", MAIN, "networking-manager", ...args],
        env: { ...f.env, ...env },
        stdin: "piped",
        stdout: "piped",
        stderr: "piped",
    }).spawn()
    const writer = child.stdin.getWriter()
    await writer.write(new TextEncoder().encode(stdin))
    await writer.close()
    const out = await child.output()
    const stdout = new TextDecoder().decode(out.stdout).trim()
    const stderr = new TextDecoder().decode(out.stderr).trim()
    return { code: out.code, json: stdout ? JSON.parse(stdout) : null, reason: stderr.split("\n").pop() ?? "" }
}

const read = (f: Fake, name: string) => Deno.readTextFileSync(`${f.state}/${name}`)
const profile = (f: Fake, name: string) => {
    try {
        return Deno.readTextFileSync(`${f.state}/profiles/${name}`)
    } catch {
        return null
    }
}

const OFFICE = [
    "802-11-wireless.ssid=dimensional-edge",
    "802-11-wireless-security.key-mgmt=wpa-psk",
    "802-11-wireless-security.psk=office-pass",
    "802-11-wireless-security.psk-flags=0",
    "connection.autoconnect-priority=0",
    "connection.autoconnect=no",
]
const VISIBLE = [
    "70:WPA2:dimensional-edge",
    "80:WPA2 WPA3:lab",
    "40:WPA2:lab",
    "60::Cafe",
    "50:WPA2 802.1X:corp",
    "30:WPA1:old\\:style",
]

Deno.test("terse fields and scan security", () => {
    assertEquals(terseFields("30:WPA1:old\\:style"), ["30", "WPA1", "old:style"])
    assertEquals(["", "WEP", "WPA1", "WPA1 WPA2", "WPA2 WPA3", "WPA2 802.1X"].map(seenSecurity), [
        "open",
        "WEP",
        "WPA",
        "WPA2",
        "WPA3",
        "enterprise",
    ])
})

Deno.test("card names, generations and bands", () => {
    assertEquals(cardName("usb", "RTL8821CU", "Realtek", "802.11ac NIC"), "Realtek 802.11ac NIC")
    assertEquals(cardName("usb", "RTL8851BU", "Realtek", "USB WLAN Adapter"), "Realtek USB WLAN Adapter (RTL8851BU)")
    assertEquals(cardName("usb", "RTL8851BU", "Realtek", ""), "Realtek (RTL8851BU)")
    assertEquals(cardName("usb", "RTL8851BU"), "USB Wi-Fi (RTL8851BU)")
    assertEquals(cardName("pci", "iwlwifi"), "Built-in Wi-Fi")
    assertEquals(["802.11ax WLAN", "802.11ac NIC", "802.11n", "802.11be", "WLAN"].map(generationOf), [
        "Wi-Fi 6",
        "Wi-Fi 5",
        "Wi-Fi 4",
        "Wi-Fi 7",
        null,
    ])
    const he6 = phyCaps("\tBand 1:\n\t\tHE Iftypes: managed\n\tBand 4:\n\t\tHE Iftypes: managed\n")
    assertEquals(he6, { direct: false, bands: ["2.4 GHz", "6 GHz"], generation: "Wi-Fi 6E" })
})

Deno.test("networking-manager: status, list and scan read AOS's Wi-Fi from GOS", async () => {
    const f = fake("office-wifi", {
        "office-wifi": OFFICE,
        "xfinitywifi": ["802-11-wireless.ssid=xfinitywifi", "connection.autoconnect-priority=5"],
    }, VISIBLE)
    try {
        const status = await manager(f, ["status"])
        assertEquals(status.code, 0, status.reason)
        assertEquals(status.json, {
            available: true,
            interface: "wlan0",
            hotspot: false,
            connected: true,
            internet: true,
            kind: "wifi",
            ssid: "dimensional-edge",
            ip: "10.0.0.9",
        })
        const list = await manager(f, ["list"])
        assertEquals(list.json, {
            known: [
                { ssid: "xfinitywifi", priority: 5, has_password: false, security: "open" },
                { ssid: "dimensional-edge", priority: 0, has_password: true, security: "WPA2" },
            ],
        })
        const scan = await manager(f, ["scan"])
        assertEquals(scan.json.networks, [
            { ssid: "lab", signal: 80, security: "WPA3" },
            { ssid: "dimensional-edge", signal: 70, security: "WPA2" },
            { ssid: "Cafe", signal: 60, security: "open" },
            { ssid: "corp", signal: 50, security: "enterprise" },
            { ssid: "old:style", signal: 30, security: "WPA" },
        ])
        // the cached list, then a rescan for next time (on a client link)
        assert(read(f, "log").includes("--rescan no"))
        // the hotspot: not connected, its name, and no rescan under whoever is on it
        Deno.writeTextFileSync(`${f.state}/conn`, "myap50G\n")
        Deno.writeTextFileSync(`${f.state}/log`, "")
        const ap = await manager(f, ["status"])
        assertEquals(ap.json.connected, false)
        assertEquals(ap.json.hotspot, true)
        assertEquals(ap.json.hotspot_ssid, "CA9B_NO.943_5G")
        await manager(f, ["scan"])
        // the rescan is detached; give a stray one time to log
        await new Promise((resolve) => setTimeout(resolve, 300))
        assert(!read(f, "log").includes("wifi rescan"), read(f, "log"))
        // nothing changed anything
        assert(!/connection (add|modify|up|delete|edit)|systemctl (stop|start)/.test(read(f, "log")))
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: connect adds a saved login (never autoconnecting), joins, and network-safety runs again; the password only on stdin", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE)
    try {
        const result = await manager(f, ["connect", "lab", "--password-stdin"], `${PASSWORD}\n`)
        assertEquals(result.code, 0, result.reason)
        assertEquals(result.json, { ip: "10.0.0.9" })
        assertEquals(read(f, "conn").trim(), "m20tool-lab")
        const saved = profile(f, "m20tool-lab")!
        assert(saved.includes("connection.autoconnect=no"), saved)
        assert(saved.includes(`802-11-wireless-security.psk=${PASSWORD}`), saved)
        const log = read(f, "log")
        assert(!log.includes(PASSWORD), "the password was on a command line")
        assert(read(f, "edits").includes(PASSWORD))
        // network-safety joins it itself: nobody stops or restarts it around the join
        assert(log.includes("nmcli --wait 30 connection up m20tool-lab"), log)
        assert(!/systemctl (stop|start|restart) network-safety|systemd-run/.test(log), log)
        // again: already on it, nothing restarted
        Deno.writeTextFileSync(`${f.state}/log`, "")
        assertEquals((await manager(f, ["connect", "lab"])).json, { ip: "10.0.0.9" })
        assert(!read(f, "log").includes("systemctl stop"))
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: a refused password puts the previous network back, removes the new login and says why", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE)
    try {
        const result = await manager(f, ["connect", "lab", "--password-stdin"], `${PASSWORD}\n`, {
            FAKE_BAD_PSK: PASSWORD,
        })
        assertEquals(result.code, 1)
        assertEquals(result.reason, "lab refused the password; back on office-wifi")
        assertEquals(read(f, "conn").trim(), "office-wifi")
        assertEquals(profile(f, "m20tool-lab"), null)
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: plain reasons for what can't be done", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE)
    try {
        assertEquals((await manager(f, ["connect", "lab"])).reason, "lab needs a password")
        assertEquals((await manager(f, ["connect", "nowhere"])).reason, "nowhere isn't in range")
        assertEquals(
            (await manager(f, ["connect", "lab", "--password-stdin"], "short\n")).reason,
            "a WPA password is 8 to 63 characters",
        )
        assertEquals(
            (await manager(f, ["connect", "CA9B_NO.943_5G"])).reason,
            "CA9B_NO.943_5G is the dog's own hotspot: network-safety brings it up by itself",
        )
        assertEquals((await manager(f, ["forget", "nowhere"])).reason, "no saved network nowhere")
        assertEquals(
            (await manager(f, ["priority", "dimensional-edge", "5000"])).reason,
            "a priority is a whole number from -999 to 999",
        )
        const usage = await manager(f, ["dance"])
        assertEquals(usage.code, 2)
        assert(usage.reason.startsWith("usage: manager"))
        const down = await manager(f, ["status"], "", { FAKE_SSH_DOWN: "1" })
        assertEquals(down.code, 1)
        assertEquals(
            down.reason,
            "can't reach AOS (10.21.31.103) over ssh: ssh: connect to host 10.21.31.103 port 22: No route to host",
        )
        // an open network in range joins with no password
        assertEquals((await manager(f, ["connect", "Cafe"])).json, { ip: "10.0.0.9" })
        assert(profile(f, "m20tool-Cafe")!.includes("connection.autoconnect=no"))
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: AOS's Wi-Fi isn't changed without a second way in (GOS's verdict)", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE, true)
    try {
        for (
            const args of [["connect", "lab", "--password-stdin"], ["forget", "dimensional-edge"], ["power-save", "on"]]
        ) {
            const refused = await manager(f, args, `${PASSWORD}\n`)
            assertEquals(refused.code, 1)
            assert(refused.reason.startsWith("not changing AOS's Wi-Fi without a second way in: "), refused.reason)
        }
        assertEquals(read(f, "conn").trim(), "office-wifi")
        assertEquals(profile(f, "m20tool-lab"), null)
        assert(profile(f, "office-wifi"))
        assertEquals(read(f, "powersave").trim(), "off")
        // a read still works
        assertEquals((await manager(f, ["status"])).json.ssid, "dimensional-edge")
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: priority and forget", async () => {
    const f = fake("myap50G", { "office-wifi": OFFICE }, VISIBLE)
    try {
        assertEquals((await manager(f, ["priority", "dimensional-edge", "7"])).json, {})
        assert(profile(f, "office-wifi")!.includes("connection.autoconnect-priority=7"))
        assertEquals((await manager(f, ["list"])).json.known[0].priority, 7)
        assertEquals((await manager(f, ["forget", "dimensional-edge"])).json, {})
        assertEquals(profile(f, "office-wifi"), null)
        assertEquals((await manager(f, ["list"])).json, { known: [] })
        // the hotspot's profile is never touched
        assert(profile(f, "myap50G"))
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

/** GOS's dongle hosting its Wi-Fi Direct group (go.json), with a driver binary on PATH */
function dongle(f: Fake, driver: string) {
    Deno.mkdirSync(`${f.root}/run`, { recursive: true })
    Deno.writeTextFileSync(
        `${f.root}/run/rtl8851bu.go.json`,
        JSON.stringify({
            ssid: "DIRECT-4H-m20",
            freq: 5745,
            channel: 149,
            interface: "rtwlan0",
            bssid: "90:de:80:62:b4:45",
        }),
    )
    Deno.writeTextFileSync(`${f.dir}/bin/rtl8851bu`, driver, { mode: 0o755 })
    // its running service's control socket (only its being there is looked at)
    Deno.writeTextFileSync(`${f.root}/run/rtl8851bu.sock`, "")
    // plugged in on GOS's USB, with its own strings
    const usb = `${f.root}/sys/bus/usb/devices/7-1.2`
    Deno.mkdirSync(usb, { recursive: true })
    for (
        const [name, value] of Object.entries({
            idVendor: "0bda",
            idProduct: "b851",
            manufacturer: "Realtek",
            product: "802.11ax WLAN Adapter",
        })
    ) {
        Deno.writeTextFileSync(`${usb}/${name}`, `${value}\n`)
    }
}

const AOS_CARD = {
    id: "usb-88492d1d4eaa",
    name: "Realtek 802.11ac NIC",
    default: true,
    where: "on AOS",
    generation: "Wi-Fi 5",
    bands: ["2.4 GHz", "5 GHz"],
    interface: "wlan0",
    bus: "usb",
    driver: "rtl8821cu",
    chipset: "RTL8821CU",
    mac: "88:49:2d:1d:4e:aa",
    connected: true,
    ssid: "dimensional-edge",
    link_mbps: 270,
    band: "5 GHz",
    channel: 128,
    modes: ["internet", "direct", "both"],
    mode: "internet",
    mode_settable: false,
    mode_reason: "this card is the dog's internet (network-safety runs it), so it doesn't host Wi-Fi Direct",
    power_save: false,
    power_save_settable: true,
    power_save_reason: null,
}

Deno.test("networking-manager: one card (AOS's), named from its bus and driver, read-only", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE)
    try {
        const cards = await manager(f, ["cards"])
        assertEquals(cards.code, 0, cards.reason)
        assertEquals(cards.json, { cards: [AOS_CARD] })
        // its own id and none works; another isn't here
        assertEquals((await manager(f, ["status", "--card", AOS_CARD.id])).json.ssid, "dimensional-edge")
        assertEquals(
            (await manager(f, ["status", "--card", "usb-000000000000"])).reason,
            "no Wi-Fi card usb-000000000000 here",
        )
        assert(!/connection (add|modify|up|delete|edit)|systemctl (stop|start)|iw dev wlan0 set/.test(read(f, "log")))
        // power saving: now (iw) and for next time (its profile); its mode can't change
        assertEquals((await manager(f, ["power-save", "on", "--card", AOS_CARD.id])).json, {})
        assertEquals(read(f, "powersave").trim(), "on")
        assert(profile(f, "office-wifi")!.includes("802-11-wireless.powersave=3"))
        assertEquals((await manager(f, ["mode", "internet"])).json, {})
        assertEquals((await manager(f, ["mode", "both"])).reason, AOS_CARD.mode_reason)
        assertEquals((await manager(f, ["mode", "sideways"])).code, 2)
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: GOS's dongle before its driver has ctl: a card from go.json that says why it can't change", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE)
    dongle(f, OLD_DRIVER)
    try {
        const cards = await manager(f, ["cards"])
        assertEquals(cards.code, 0, cards.reason)
        assertEquals(cards.json.cards[0].id, AOS_CARD.id)
        const card = cards.json.cards[1]
        assertEquals([card.id, card.name, card.bus, card.mode, card.band, card.channel], [
            "usb-90de8062b445",
            "Realtek 802.11ax WLAN Adapter",
            "usb",
            "direct",
            "5 GHz",
            149,
        ])
        assertEquals([card.default, card.where, card.generation, card.bands], [false, "on GOS", "Wi-Fi 6", []])
        assertEquals(card.modes, ["direct"])
        assertEquals([card.mode_settable, card.power_save_settable], [false, false])
        assert(card.mode_reason.includes("no control command"))
        // its saved networks are Desktop's; the rest needs ctl
        assertEquals((await manager(f, ["list", "--card", card.id])).json, { known: [] })
        const status = await manager(f, ["status", "--card", card.id])
        assertEquals(status.code, 1)
        assertEquals(status.reason, card.mode_reason)
        // AOS's card still goes to AOS
        assertEquals((await manager(f, ["status"])).json.ssid, "dimensional-edge")
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: GOS's dongle plugged in, its driver not up yet: a card that says so, AOS's still listed", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE)
    dongle(f, CTL_DRIVER)
    Deno.removeSync(`${f.root}/run/rtl8851bu.go.json`)
    Deno.removeSync(`${f.root}/run/rtl8851bu.sock`)
    try {
        const cards = await manager(f, ["cards"])
        assertEquals(cards.code, 0, cards.reason)
        assertEquals(cards.json.cards.length, 2)
        assert(cards.json.cards[1].mode_reason.includes("isn't running yet"), cards.json.cards[1].mode_reason)
        assert(!read(f, "log").includes("rtl8851bu ctl card"), "asked a driver that has no socket")
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("networking-manager: GOS's dongle with ctl: its card and commands go to its driver, the password on stdin", async () => {
    const f = fake("office-wifi", { "office-wifi": OFFICE }, VISIBLE)
    dongle(f, CTL_DRIVER)
    try {
        const cards = await manager(f, ["cards"])
        assertEquals(cards.json.cards.map((card: { id: string }) => card.id), [AOS_CARD.id, "usb-90de8062b445"])
        assertEquals(cards.json.cards[1].mode, "both")
        // this side names it and says where it is, whatever the driver said
        assertEquals([cards.json.cards[1].name, cards.json.cards[1].where], ["Realtek 802.11ax WLAN Adapter", "on GOS"])
        const id = ["--card", "usb-90de8062b445"]
        assertEquals((await manager(f, ["status", ...id])).json.ip, "10.0.0.20")
        const joined = await manager(f, ["connect", "lab", "--password-stdin", ...id], `${PASSWORD}\n`)
        assertEquals(joined.json, { ip: "10.0.0.20" }, joined.reason)
        assertEquals(read(f, "dongle_pw").trim(), PASSWORD)
        assertEquals((await manager(f, ["mode", "internet", ...id])).json, {})
        assertEquals((await manager(f, ["power-save", "off", ...id])).json, {})
        const log = read(f, "log")
        assert(!log.includes(PASSWORD), "the password was on a command line")
        assert(log.includes("rtl8851bu ctl connect lab --password-stdin"), log)
        assert(log.includes("rtl8851bu ctl mode internet"), log)
        // nothing reached AOS's NetworkManager for the dongle
        assert(!/connection (add|modify|up)|systemctl stop/.test(log), log)
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})

Deno.test("gos/networking-manager: puts the manager where Desktop looks, idempotent, and reverts", async () => {
    const f = fake("", {}, [])
    try {
        const step = async (mode: string) => {
            const out = await new Deno.Command(Deno.execPath(), {
                args: ["run", "-A", "--unstable-net", MAIN, "board-step", "gos/networking-manager", mode],
                env: f.env,
                stdin: "null",
                stdout: "piped",
                stderr: "piped",
            }).output()
            const line = new TextDecoder().decode(out.stdout).split("\n").find((l) => l.startsWith("M20TOOL "))
            assert(line, new TextDecoder().decode(out.stderr))
            return JSON.parse(line.slice(8)).todos as string[]
        }
        const path = `${f.root}/home/user/.dimos/networking/manager`
        const config = `${f.root}/home/user/.dimos/config.yaml`
        Deno.mkdirSync(`${f.root}/home/user/.dimos`, { recursive: true })
        Deno.writeTextFileSync(config, "desktop:\n  port: 5555\n")
        // the manager, and Desktop's config naming network-safety as the fallback
        assertEquals((await step("check")).length, 2)
        await step("apply")
        assertEquals(await step("check"), [])
        assert(
            Deno.readTextFileSync(config).startsWith(
                'desktop:\n  port: 5555\nnetworking:\n  fallback: "network-safety',
            ),
        )
        assert(Deno.readTextFileSync(path).includes("exec /usr/local/bin/m20tool networking-manager"))
        assertEquals(Deno.statSync(path).mode! & 0o777, 0o755)
        await step("apply")
        assertEquals([...Deno.readDirSync(`${f.root}/home/user/.dimos/networking`)].length, 1)
        assertEquals((await step("revert-check")).length, 2)
        await step("revert")
        assertEquals(await step("revert-check"), [])
        assertEquals(Deno.readTextFileSync(config), "desktop:\n  port: 5555\n")
    } finally {
        Deno.removeSync(f.dir, { recursive: true })
    }
})
