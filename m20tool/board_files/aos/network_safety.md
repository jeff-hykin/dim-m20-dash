# M20 network safety

> **If the handheld controller disconnects after ~15 min, this is probably why.** How the controller connects isn't
> confirmed yet. If it isn't seen as a hotspot station, the 15 min AP check finds "nobody" and switches to Wi-Fi.
> Fix: `sudo systemctl stop network-safety` (the hotspot comes back), then raise `apCheckMinutes` in config.json.

One program keeps a way back into the dog, on two boards (one source, `role` in each board's `config.json`):

- **AOS** (role `aos`, the board with the Wi-Fi radio, 10.21.31.103): `wlan0` can be either the factory hotspot (AP) or
  a client on a Wi-Fi network, never both; it picks between them (the first diagram). Wi-Fi changes asked of it
  (the phone app, through Desktop's networking manager) go through it too, and only when GOS confirms a second way in.
- **GOS** (role `gos`, 10.21.31.104): picks GOS's uplink, through AOS on eth0 or through the RTL8851BU USB Wi-Fi
  dongle (the second diagram), and answers whether the dongle is a working second way in.

### AOS: wlan0

Same diagram, rendered: https://claude.ai/artifact/39Ye3L3YTyPbkcLMiuDjq8

```mermaid
stateDiagram-v2
  direction TB
  [*] --> Boot
  Boot --> APDiscovery: saved mode = AP,<br/>or config unreadable
  Boot --> InternetDiscovery: saved mode = Wi-Fi Internet
  Boot --> NoInternetDiscovery: saved mode = Wi-Fi No Internet

  state "AP mode" as AP {
    APDiscovery: AP Discovery<br/>(saves mode = AP)<br/>start the hotspot
    APUp: AP Up
    APDiscovery --> APUp: hotspot up
    APDiscovery --> APDiscovery: start failed,<br/>under 3 failures
    APUp --> APUp: 15 min check,<br/>someone connected
    APUp --> APDiscovery: hotspot went down,<br/>under 3 failures
  }
  APUp --> InternetDiscovery: 15 min check,<br/>nobody connected (fresh)
  APDiscovery --> InternetDiscovery: 3rd failure (fresh)

  state "Wi-Fi Internet mode" as WI {
    InternetDiscovery: Wi-Fi Internet Discovery<br/>(saves mode = Wi-Fi Internet)<br/>15 min to find internet
    InternetSoft: Wi-Fi Internet Soft
    InternetBumps: Wi-Fi Internet Bumps<br/>rejoin the same network
    InternetHard: Wi-Fi Internet Hard
    InternetDiscovery --> InternetDiscovery: join failed or no internet,<br/>network marked bad, next one
    InternetDiscovery --> InternetSoft: joined + internet
    InternetSoft --> InternetHard: 30 min, no trouble
    InternetSoft --> InternetBumps: link lost or internet lost
    InternetBumps --> InternetSoft: rejoined + internet<br/>(30 min restarts, 15 min clock keeps running)
    InternetBumps --> InternetDiscovery: rejoin failed: network marked bad<br/>(bad list and 15 min clock kept)
  }
  InternetHard --> InternetDiscovery: link lost or internet lost (fresh)
  InternetDiscovery --> NoInternetDiscovery: 15 min used up,<br/>or no good candidates
  InternetBumps --> NoInternetDiscovery: Discovery's 15 min used up<br/>(no rejoin)

  state "Wi-Fi No Internet mode" as WN {
    NoInternetDiscovery: Wi-Fi No Internet Discovery<br/>(saves mode = Wi-Fi No Internet)<br/>15 min to find any stable link
    NoInternetSoft: Wi-Fi No Internet Soft
    NoInternetBumps: Wi-Fi No Internet Bumps<br/>rejoin the same network
    NoInternetHard: Wi-Fi No Internet Hard
    NoInternetDiscovery --> NoInternetDiscovery: join failed,<br/>network marked bad, next one
    NoInternetDiscovery --> NoInternetSoft: joined, link held 60 s
    NoInternetSoft --> NoInternetHard: 30 min, no trouble
    NoInternetSoft --> NoInternetBumps: link lost
    NoInternetBumps --> NoInternetSoft: rejoined<br/>(30 min restarts, 15 min clock keeps running)
    NoInternetBumps --> NoInternetDiscovery: rejoin failed: network marked bad<br/>(bad list and 15 min clock kept)
  }
  NoInternetHard --> InternetDiscovery: link lost (fresh)
  NoInternetDiscovery --> APDiscovery: 15 min used up,<br/>or no good candidates
  NoInternetBumps --> APDiscovery: Discovery's 15 min used up<br/>(no rejoin)
  NoInternetSoft --> APDiscovery: 15 min with nobody<br/>connected (ssh, ...)
  NoInternetHard --> APDiscovery: 15 min with nobody<br/>connected (ssh, ...)
  NoInternetSoft --> InternetSoft: 15 min re-check finds internet
  NoInternetHard --> InternetSoft: 15 min re-check finds internet

  note right of APDiscovery
    Also entered on any unexpected
    error, and by systemd
    ExecStopPost if the tool dies.
    Failures = failed starts + drops;
    only a stable 15 min clears them
  end note
```

### AOS: requested Wi-Fi changes

`m20-network-safety request connect SSID [--password-stdin] [--hidden] | forget SSID | power-save on|off` (root; m20tool's
networking manager runs it for the phone app) hands the change to the running loop over
`/run/network-safety/control.sock`, which carries it out between passes, so it never races the state machine:

1. **Guard:** it asks GOS (`http://10.21.31.104:8722/secondary`) whether the dongle is a second way in, and refuses
   (`not changing AOS's Wi-Fi without a second way in: <why>`) unless it is. `--force` skips this (setup on a dog with
   no dongle); `guardWlanChanges: false` turns it off.
2. **connect:** saves the network (autoconnect off; the passphrase only on nmcli's stdin), joins it and, on success,
   starts a Soft stretch on it (fresh Discovery clock). On failure the new login is removed (or the old password put
   back) and the previous network is rejoined; the reason comes back in plain words.
3. **forget:** deletes the network's profiles; if it was in use, the loop sees the link go and moves on (Bumps, then
   Discovery or the hotspot). **power-save:** `iw` now and the active profile for next time.

A loop from before requests (no socket) is restarted into the installed build first; like every restart of it, that
brings the hotspot up for a moment.

### GOS: the uplink

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Primary
  Primary --> Dongle: through AOS failed failAfter (3) probes in a row,<br/>dongle joined
  Primary --> NoUplink: through AOS failed 3 in a row,<br/>dongle not joined
  Dongle --> Primary: through AOS answered recoverAfter (6) in a row
  Dongle --> NoUplink: dongle link lost
  NoUplink --> Primary: through AOS answers
  NoUplink --> Dongle: dongle joined
```

| State | Default route | Tailscale's WireGuard UDP on the dongle | DNS |
|---|---|---|---|
| Primary | via AOS on eth0, metric 600; the dongle's at metric 4000 (standby, used only by sockets bound to it) | dropped (Tailscale stays on eth0) | eth0's (1.1.1.1, 8.8.8.8) |
| Dongle | the dongle's, metric 50 | allowed | the dongle's lease's |
| NoUplink | as it was | as it was | as it was |

- **Probe:** every `probeSeconds` (5) a ping to `probeTargets` (1.1.1.1, 8.8.8.8) bound to eth0, so the probe tests
  the AOS path whatever the default route is. Hysteresis: `failAfter` (3) failures to leave Primary, `recoverAfter`
  (6) successes to come back.
- **The dongle is a warm standby:** its driver (`rtl8851bu serve --routing off`) keeps it joined to the office Wi-Fi
  and only gives it its address; this tool owns its routes, its Tailscale rule and its DNS, read from the driver's
  `/run/rtl8851bu.sock` (`status`: the station's interface, address and DNS). Unplugged or not joined is just "not
  joined": nothing fails, and it is used again as soon as it reports a link.
- **The route through AOS** (`default via 10.21.31.103 dev eth0 metric 600`, eth0's DNS) is kept here every pass;
  this replaced the one-shot `aos-uplink` service.
- **Second way in** (`m20-network-safety secondary`, or `GET /secondary` on `10.21.31.104:8722`): ok only when the
  dongle is joined, `internetCheckUrl` answers 204 through it, and Tailscale's relay (`tailscaleCheckUrl`) answers
  through it. Cached `secondaryCacheSeconds` (20). `GET /status` gives the state.

State: `/run/network-safety/state.json` on each board (`status` prints it with the config).

## Files

| Path (on AOS and GOS) | What |
|---|---|
| `~/readme/network_safety.md` | this file |
| `/usr/local/libexec/m20-network-safety` | the whole tool, compiled (`deno compile`, no code cache): needs no Deno, so no Deno install or update can break it. Source: `m20tool/board_files/aos/network_safety_main.js` in github.com/dimensionalOS/dim-m20-ctrl |
| `~/readme/network_safety/config.json` | settings plus the saved mode; written by the tool |
| `/etc/systemd/system/network-safety.service` | the service (GOS's has no hotspot `ExecStopPost`) |
| `/run/network-safety/state.json`, `/run/network-safety/control.sock` | the loop's state; requests (root only) |
| `host_start.sh` (vendor) | its last line, which ran the vendor's `loop_start_ap.sh`, is commented out on install |

## What it does

Three modes: AP, Wi-Fi Internet and Wi-Fi No Internet. Each Wi-Fi mode goes Discovery → Soft → Hard.
Only two things are stable: being on the internet, or someone being connected. Everything else is on a timer.

- **Boot:** resumes the Discovery of the mode saved in `config.json` (missing, corrupt or unreadable → AP).
  Entering any Discovery (AP Discovery included) saves its mode.
- **AP:** every 15 min it checks whether anyone is using the dog: a station on the hotspot (phone,
  controller app, laptop) or an inbound TCP session that arrived over the hotspot or Tailscale (`countedInterfaces`).
  Anything wired never counts: the other boards on the internal switch, or a laptop on a direct Ethernet cable.
  Nobody → Wi-Fi Internet Discovery. It errs towards "nobody": a missed user can still get back in within the next
  15 min window. A Wi-Fi Direct client counts too (below). 3 hotspot failures (failed starts or drops; a stable 15 min clears the count) → Wi-Fi Internet
  Discovery, so a broken or flapping hotspot alternates with Wi-Fi tries instead of looping.
- **Discovery (15 min):** takes the hotspot down, scans both bands, and tries saved networks in range first (highest
  `connection.autoconnect-priority` first, the order the phone app sets, then strongest), then open ones, strongest
  first. A join must stay up 60 s; Wi-Fi Internet also needs internet (Tailscale online /
  `tailscale ping`). A network that fails is marked bad for the rest of this Discovery. Success → Soft. Out of
  time, or no good candidates left → the next mode down: Wi-Fi Internet → Wi-Fi No Internet → AP.
- **Soft:** 30 min without trouble → Hard. Trouble (link lost, or for Wi-Fi Internet a failed 15 min internet
  check) → **Bumps**, one rejoin of the same network: success → Soft (30 min restarts); failure → that network is
  marked bad and it goes back to the same Discovery, keeping its bad list and its 15 min clock. Soft keeps burning
  its Discovery's 15 min: trouble after they're used up skips the rejoin and goes to the next mode down, so a flaky
  network can't hold it in Soft ↔ Bumps forever.
- **Hard:** trouble → Wi-Fi Internet Discovery, fresh (bad list cleared, new 15 min).
- **Wi-Fi No Internet** Soft/Hard still check internet every 15 min; if it shows up → Wi-Fi Internet Soft (new
  15 min clock). No inbound session (ssh, ...) over wlan0 for 15 min (`noInternetIdleMinutes`) → AP.
- **Wi-Fi Direct clients (someone driving):** a phone on the robot's Wi-Fi Direct group counts as someone connected,
  like a station on the hotspot: AP stays up, Wi-Fi No Internet stays, and while one is on, Discovery and Bumps hold
  wlan0 as it is (no hotspot down, no scan, no join or rejoin; the Discovery clock starts over once they leave), so
  the dog never hops networks (e.g. onto an open one) under a driver. The group is on GOS's USB dongle: the tool asks
  GOS's Desktop over the wired LAN, `GET http://10.21.31.104:5555/gateways/desktop/net/wifi_direct/clients` (no
  login; counts only: the group's stations and the peers with a TCP session to its address), every 5 s, beside the
  loop so a slow or silent GOS never holds it up. Phones on the no-dongle group on AOS's own radio (below) are the
  same kind of client: one count, `wifiDirect`, holds both. No answer, an error, or a station list
  older than 10 s counts as nobody, after a 20 s grace for a client seen just before; an answer of nobody counts at
  once. So the hold can only last while someone who can reach the robot is on the group.
- **Any failure lands in AP:** an unexpected error inside the loop starts the hotspot. If the process dies or hangs
  (systemd watchdog, 15 min; the loop pings it every pass), `ExecStopPost` starts the hotspot unless it's already up,
  and `Restart=always` (no start limit, every 30 s) brings the tool back. A missing binary lands the same way.

## System commands it runs

`nmcli` (state, scan, join, AP down), `iw dev wlan0 station dump` (who is on the hotspot), `tailscale status` /
`tailscale ping` (internet), `iw dev <group> info` / `station dump` (the no-dongle group), an HTTP GET
to GOS's Desktop (its Wi-Fi Direct clients), and the vendor's `/opt/robot/scripts/board_resources/wifi/ap_start.sh start 5G`
(hotspot up the stock way). Inbound connections are read from `/proc/net/tcp`.

## Changing it

- **Timers and limits** are in `config.json` (`apCheckMinutes`, `discoveryMinutes`, `softToHardMinutes`, `noInternetIdleMinutes`,
  `joinHoldSeconds`, `onlineCheckSeconds`, `allowOpenNetworks`, `tailscalePingPeers`, ...). Wi-Fi Direct:
  `wifiDirectUrls` (the Desktops to ask; `[]` asks no one), `groupStateFile`, `wifiDirectPollSeconds`,
  `wifiDirectTimeoutSeconds`, `wifiDirectGraceSeconds`, `wifiDirectStaleSeconds`. Edit, then `sudo systemctl restart network-safety` (this restarts the hotspot: see below).
- **Add a Wi-Fi network:** `sudo nmcli connection add type wifi ifname wlan0 con-name <name> ssid <ssid>
  wifi-sec.key-mgmt wpa-psk wifi-sec.psk <password> connection.autoconnect no`. Saved networks must have
  autoconnect off, so NetworkManager never fights the hotspot on its own.
- **See what it's doing:** `NETWORK_SAFETY_DIR=~/readme/network_safety /usr/local/libexec/m20-network-safety status`,
  the same with `dry-run` (every check, changes nothing; works as any user), `journalctl -u network-safety -f`.
- **Stop it:** `sudo systemctl disable --now network-safety` (leaves the hotspot up). To hand the radio back to the
  vendor entirely, also restore `host_start.sh` from its `.orig-before-network-safety` backup.

## Install

`m20tool setup` (github.com/dimensionalOS/dim-m20-ctrl, `m20tool/`) does all of it, idempotently:

1. The compiled tool to `/usr/local/libexec/m20-network-safety` (when its sha256 isn't this release's), this file to
   `~/readme/`, `network-safety.service` to `/etc/systemd/system/` (it sets `NETWORK_SAFETY_DIR` to
   `~/readme/network_safety`, where `config.json` stays).
2. Stop the vendor's hotspot babysitter: in `/opt/robot/scripts/board_resources/wifi/host_start.sh` (run by
   `start.service`), comment out the last line, `/opt/robot/scripts/wifi/loop_start_ap.sh`, keeping a backup
   (`host_start.sh.orig-before-network-safety`). Don't disable `start.service`: it also starts PTP time sync and eth2.
   Boot still brings the hotspot up; this tool restarts it from then on. Also `rm /etc/m20-hotspot-off` and restore
   `ap_start.sh` from `ap_start.sh.orig-before-hotspot-flag` (the flag guard isn't needed any more).
3. Turn autoconnect off on saved Wi-Fi profiles; disable the older `m20-wifi-deadman.service` (they would fight).
4. `systemctl enable network-safety`, and start it only if it isn't running: setup never restarts it (a restart brings
   the hotspot up), so a running older version switches to the new one at its next restart (crash, watchdog, boot).
   Older installs ran `~/readme/network_safety/main.js` with `/usr/local/bin/deno`; setup removes that `main.js`.

## Nuances

- **The vendor's hotspot babysitter is off.** The factory `loop_start_ap.sh` turns the hotspot back on whenever the
  radio looks idle, a simpler version of this tool's AP fallback that would undo every Wi-Fi join. Install comments
  out the one line in `host_start.sh` that launches it. `start.service` itself stays on, because it also starts PTP
  time sync (`ptp103.sh`) and eth2. Boot still brings the hotspot up, and this tool restarts it after that.
  Uninstalling this tool means restoring `host_start.sh` from `host_start.sh.orig-before-network-safety`, or the
  hotspot won't come back on its own after a radio hiccup.

- **The no-dongle Wi-Fi Direct group** (`m20tool/board_files/nodongle`, off unless `nodongle_on.sh` ran): a P2P group
  owner on `p2p0`, on `wlan0`'s channel. The radio allows one AP *or* one group owner, so while the group is up (its
  `/run/nodongle/group.json`, `groupStateFile`) the hotspot can't start: AP mode then keeps the group as the way in
  instead of starting the hotspot, and ExecStopPost skips `ap_start.sh`. Phones on the group count as "someone
  connected" (Wi-Fi Direct clients, like GOS's group's: they also hold wlan0 as it is, so its channel stays; and
  inbound sessions on `p2p0`). This tool never changes `p2p0`; the group follows `wlan0`'s
  channel by itself.

## Risks

- `systemctl restart network-safety` (or a crash) puts the hotspot up, so a remote session over Wi-Fi drops until
  the next 15 min check finds nobody on the hotspot and searches again.
- Joining open networks exposes ssh (password `'`) to whoever else is on them; `allowOpenNetworks` turns it off.
- (Medium) How the handheld controller connects isn't confirmed. If it uses the hotspot it shows up as a station and
  the hotspot stays; if it uses another path, a switch to Wi-Fi could cut it mid-use. See the note at the top.
- Without Tailscale logged in on AOS, every network counts as "no internet" and the dog alternates AP and Wi-Fi
  every 15 min.
