# No-dongle phone link (M20)

The phone app's Wi-Fi Direct link and Bluetooth handshake on **AOS's own radio** (the built-in RTL8821CU, `wlan0` +
`p2p0`, `hci0`) instead of the RTL8851BU USB dongle on GOS. Written, staged, **not enabled**: `nodongle_on.sh` switches
to it at runtime, `nodongle_off.sh` switches back, and a reboot of the boards is always back to the dongle.

## How it works

```
phone 192.168.49.x ── Wi-Fi Direct DIRECT-xy-m20-aos (p2p0, wlan0's channel) ── AOS 192.168.49.254
                                                                               │ proxy ARP for .1, route .1/32 via eth2
                                                                               ▼
                                                     GOS eth0 10.21.31.104, 192.168.49.1/32 on nodongle0 (Desktop)
```

- **Group (AOS, `aos/nodongle-group`, `nodongle-group.service`).** A wpa_supplicant of its own on `p2p0` (the Realtek
  driver's second interface, which NetworkManager already ignores; NetworkManager's wpa_supplicant keeps `wlan0`)
  hosts a persistent P2P group `DIRECT-xy-m20-aos` (WPA2, passphrase made once into the staging folder). It's off
  D-Bus, so NetworkManager never sees it (it removes P2P groups it didn't start). `p2p_no_group_iface=1`: the group
  runs on `p2p0` itself. AOS is 192.168.49.254 on it; dnsmasq answers DHCP on `p2p0` only (.100-.199, no router, no
  DNS, so the phone keeps its own internet).
- **Forwarding: routing, no NAT.** The phone talks to GOS's **192.168.49.1** directly. AOS answers ARP for it on the
  group (a proxy ARP entry) and routes it to GOS (`192.168.49.1/32 via 10.21.31.104 dev eth2`); GOS holds
  192.168.49.1/32 on a dummy interface (`nodongle0`) and answers through its default route, which is already AOS. So
  TCP 5555 (Desktop), TCP 7450 (the phone link) and WebRTC media all just work: the zenoh-gateway's 192.168.49.1 host
  candidate is reachable from the phone, with no TURN and no DNAT. iptables on AOS only accepts phone ⇄ 192.168.49.1
  in FORWARD / DOCKER-USER (docker's FORWARD policy is DROP) and drops the vendor's DDS (UDP 7400-7700) on `p2p0`, as
  office-nat does on `wlan0`. Every rule carries the comment `nodongle`, so cleanup finds them all.
- **Why 192.168.49.0/24 and not .50.** GOS keeps 192.168.49.1, so nothing in Desktop changes: the phone link's TLS
  certificate is made for 192.168.49.1, the zenoh-gateway's group-path filter (`zenoh_gateway/group_path.rs`) keeps
  192.168.49.0/24 candidates for a 192.168.49.x client, and the app's saved host stays right. The dongle's group and this never
  run together: the switch puts the dongle in mode internet (a station on the office Wi-Fi only, through a runtime
  drop-in `/run/systemd/system/rtl8851bu-go.service.d/nodongle.conf`, so its saved mode and a reboot keep `both`), and
  `nodongle-gos.service` refuses to start while another interface holds 192.168.49.1. The dongle's station stays up as
  the way into GOS that doesn't need AOS's `wlan0` (GOS's network-safety fails over to it).
- **GOS (`gos/nodongle-gos`, `gos/nodongle-gos-sync.py`, `nodongle-gos.service`).** Brings up `nodongle0`, and every
  3 s copies AOS's `/run/nodongle/group.json` into `/run/dimos-wifi-direct.json` (the state file Desktop reads first:
  ssid, passphrase, freq, ip 192.168.49.1, interface `nodongle0`), so Desktop keeps its phone link on
  192.168.49.1:7450 and its QR code shows the AOS group. It also pushes Desktop's device info (loopback
  `GET /gateways/desktop/info/device`, cut to the five handshake fields, never the phone link's credentials) to AOS.
- **Bluetooth (AOS, `aos/nodongle-ble.py`, `nodongle-ble.service`).** Python + BlueZ D-Bus (no installs): the same
  service, two characteristics, manufacturer data and 100-152 ms interval as Desktop's handshake, on AOS's `hci0`.
  Wi-Fi Direct = the AOS group with host 192.168.49.1:5555; device = GOS Desktop's own (same machine_id, so the phone
  keeps its saved password). GOS's own advertising stops with `rtl8851bu-bt`.

## Channel and roaming

The radio has one channel (`#channels <= 1`), so the group sits on `wlan0`'s channel, and wpa_supplicant won't start a
group owner on a radar (DFS) or no-IR channel. The office's 5 GHz `dimensional-edge` is on channel 100 (DFS) and
`office-wifi` is pinned to 5 GHz (`band a`) today, so the switch **pins `office-wifi` to 2.4 GHz** (`PIN_OFFICE_BAND=bg`
in `nodongle.conf`; the office's 2.4 GHz is on channel 6) and rejoins it once (a few seconds' drop of AOS's Wi-Fi, and
of anything riding it, like a Tailscale ssh into GOS; the switch runs detached so that can't kill it). Off puts `band a`
back.

`nodongle-group` checks every 3 s:

- `wlan0` moved to another allowed channel (roamed to another AP, or network-safety joined another network): it
  removes the group and starts it again there. Phones drop and rejoin (the app's reconnect), a few seconds.
- `wlan0` on a DFS / no-IR channel (e.g. joined a 5 GHz network on 52-144): no group until it leaves (logged once).
- `wlan0` on no network (network-safety searching, or out of range): the group stays where it is; with no group yet
  it starts on `FALLBACK_FREQ` (2437). This is what keeps the phone link up when the dog walks out of office range.
- the group gone (driver, wpa_supplicant): started again, backing off up to 60 s on repeated failures.

## network-safety

network-safety (`../aos/network_safety_main.js`) runs AOS's `wlan0`. What it must and mustn't do with a group up:

- **Never tear the group down.** It only ever touches `wlan0` (nmcli on `wlan0`, the `myap50G` hotspot) and never
  `p2p0`. But the hotspot is an AP, and the radio allows one AP *or* one group owner (`#{AP, P2P-GO} <= 1`): starting the
  hotspot can't work while the group is up (and the vendor's `ap_start.sh` also does `iw reg set CN`).
- **A connected group client is "in use".** Phones on the group talk to GOS, not AOS, so they don't show as inbound TCP
  sessions on AOS.

This branch teaches it both, through `/run/nodongle/group.json` (`groupStateFile` in its config; no file = exactly
today's behaviour):

- `connectionsNow` counts the group's stations (`iw dev p2p0 station dump`) and inbound sessions on `p2p0`, in AP mode's
  15-min check and Wi-Fi No Internet's idle check.
- AP Discovery with the group up doesn't start the hotspot: the group (WPA2, a laptop can join it with the passphrase)
  is the way in. AP Up stays up while the hotspot *or* the group is.
- `network-safety.service`'s ExecStopPost skips `ap_start.sh` while `p2p0` is a group owner.
- Tests: two scenarios in `../../network_safety_scenarios_test.ts` (a phone on the group: AP Up holds, no hotspot; nobody
  on it: on to Wi-Fi Discovery, no hotspot).

It reaches the dog only through `m20tool setup` (new compiled tool + unit; setup never restarts a running
network-safety, so the new one takes over at its next restart). AOS runs an older copy today (12-07: the Nov 4 Deno
`~/readme/network_safety/main.js`, not the compiled tool). Until then `nodongle_on.sh` warns: with the old tool, if
AOS loses Wi-Fi, its hotspot fails to start while the group holds the AP slot (3 tries, then back to searching), and
phones on the group don't count as in use. With the hotspot itself up (AP mode), the group can't start; `nodongle-group`
keeps retrying (backing off) and comes up once network-safety joins a network again.

## Files

| On the boards (`/var/opt/robot/data/nodongle/`) | What |
|---|---|
| `nodongle.conf` | addresses, interfaces, the band pin, the fallback channel |
| `nodongle_on.sh`, `nodongle_off.sh`, `common.sh` | the switch (GOS, as user); `--dry-run` prints every change, makes none |
| `stage.sh` | (laptop) copies this folder to both boards; never installs or starts anything |
| `aos/nodongle-group`, `aos/nodongle-group.service` | the group, DHCP, forwarding; `status`, `run --dry-run`, `cleanup` |
| `aos/nodongle-ble.py`, `aos/nodongle-ble.service` | the Bluetooth handshake on `hci0`; `--print` shows what it would serve |
| `gos/nodongle-gos`, `gos/nodongle-gos-sync.py`, `gos/nodongle-gos.service` | 192.168.49.1 on `nodongle0`, Desktop's state file, device info to AOS |
| `passphrase` (AOS, root 0600), `office-band.before` (AOS, while on) | made by the switch, kept across stagings |

Runtime: `/run/nodongle/` on AOS (`group.json`, `gos/device.json`, wpa_supplicant's socket), `/run/dimos-wifi-direct.json`
on GOS. Logs: `journalctl -u nodongle-group -u nodongle-ble` (AOS), `journalctl -u nodongle-gos` (GOS), the switch's
`~/.local/state/nodongle/switch.log` (GOS).

## Testing it

1. From a laptop: `m20tool/board_files/nodongle/stage.sh` (files only).
2. On GOS: `/var/opt/robot/data/nodongle/nodongle_on.sh --dry-run`: read the plan.
3. `/var/opt/robot/data/nodongle/nodongle_on.sh`. It puts `rtl8851bu-go` in mode internet (its group goes, its station stays), stops `rtl8851bu-bt`, pins the office band and
   rejoins (a few seconds), starts `nodongle-group`, `nodongle-gos`, `nodongle-ble`, then prints the group, GOS's
   192.168.49.1 and the phone link listener, and what Bluetooth serves.
4. Phone: forget nothing; scan in the app. The M20 shows up (same name and machine_id); connecting joins
   `DIRECT-xy-m20-aos`, logs in at 192.168.49.1:5555. Check the camera (WebRTC) and notifications (the phone link).
   `ssh m20-aos sudo /var/opt/robot/data/nodongle/aos/nodongle-group status` shows the station; Desktop's
   `GET /gateways/desktop/net/link` shows the path.
5. Walk out of office range: AOS loses `dimensional-edge`, the group stays on channel 6, the link should hold.
6. Back: `/var/opt/robot/data/nodongle/nodongle_off.sh` (`--reconnect-office` to put `wlan0` back on 5 GHz now). It
   stops and removes the three units, checks nothing is left (route, proxy ARP, iptables, `nodongle0`, state files),
   restores `band a`, removes the dongle's drop-in and restarts it in its own mode, starts `rtl8851bu-bt`, then waits for `/run/rtl8851bu.go.json`.

If anything is wedged: `nodongle_off.sh` again (idempotent), or reboot GOS and AOS (nothing here is enabled).

## Risks

- **Shared channel, 2.4 GHz.** Office Wi-Fi and the group share one radio and one channel: channel 6, 20 MHz, crowded in
  the office. Expect lower throughput than the dongle on 149 (5 GHz); the camera's H.264 should fit, several streams may
  not. Office traffic through AOS (GOS's internet) and the phone's media share the airtime.
- **Roaming re-forms the group** (seconds of drop) whenever `wlan0`'s channel changes; network-safety's scans
  (Discovery) take the radio off-channel too, stuttering the group while it searches.
- **The band pin's rejoin** can look like a lost link to network-safety, which may then run a Discovery (a scan, then
  the strongest saved network: `office-wifi`, now on 2.4 GHz).
- **The driver's concurrency policy is unknown.** When `wlan0` joins a network on another channel while the group is up,
  Realtek drivers usually move the group to the client's channel (nodongle-group then sees it there, or re-forms it);
  if this one refused the join instead, network-safety's Wi-Fi searches would fail while the group is up.
- **The hotspot (network-safety's way back in) and the group are exclusive.** With the updated tool, the group *is* the
  way in while it's up; with today's tool, AOS's fallback hotspot can't come up while the group runs (see above).
- **Untested driver paths.** The RTL8821CU's P2P GO on `p2p0` beside a `wlan0` STA, through a separate wpa_supplicant,
  hasn't run on this board yet (only read-only probes: `p2p0` exists, P2P-GO is a supported mode, the combination
  allows it). If `p2p_group_add` fails, `journalctl -u nodongle-group` says so and off cleans up.
- **Android join.** The app joins with `WifiP2pConfig` (network name + passphrase + the group's frequency); the
  frequency comes from the live group, so a re-formed group on a new channel is handed out correctly on the next scan.
