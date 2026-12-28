# m20tool

Set up and operate a Deep Robotics M20 (Lynx) robot dog: one Deno-compiled binary, no other dependencies. It lives in
the M20 Ctrl repo but installs on its own:

```sh
curl -fsSL https://raw.githubusercontent.com/dimensionalOS/dim-m20-ctrl/main/m20tool/install.sh | sh
```

Linux x86_64 / aarch64 (glibc; the dog's boards are aarch64, glibc 2.31) and macOS x86_64 / arm64. It installs to
`/usr/local/bin` (sudo if needed), else `~/.local/bin`; `M20TOOL_INSTALL_DIR` picks the folder.

`m20tool help` (or `--help`) is how to reach the dog: the boards, their addresses and logins, the hotspot (AP mode), the
direct cable.

## Commands

| Command                                                | What                                                                                                                                                                                                                                    |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `m20tool help`                                         | boards, addresses, passwords (and their overrides), ways in, AP mode vs Wi-Fi                                                                                                                                                           |
| `m20tool setup [--dry-run] [--skip <id>]`              | set a dog up from a laptop (below); asks for the Wi-Fi to join first                                                                                                                                                                    |
| `m20tool install-on-dog [--dry-run]`                   | install this m20tool and the docs on GOS and AOS, and Desktop's networking override on GOS (below)                                                                                                                                      |
| `m20tool setup-step [<id>] [--revert] [--dry-run]`     | one setup step on its own (check first), or undo it; no id lists them (below)                                                                                                                                                           |
| `m20tool status`                                       | motion state, gait, usage mode, charge, battery, errors (read-only)                                                                                                                                                                     |
| `m20tool battery`                                      | both battery packs and the charge state (read-only)                                                                                                                                                                                     |
| `m20tool stand`                                        | ready for dimos: Stand, RL Control, navigation mode, agile stairs gait                                                                                                                                                                  |
| `m20tool direct`                                       | ready for axis driving: Stand, RL Control, regular mode, Basic gait                                                                                                                                                                     |
| `m20tool lie_down`                                     | zero velocity, then Sit                                                                                                                                                                                                                 |
| `m20tool dock`                                         | start autonomous charging (standing ~2 m in front of the dock, facing both reflectors); returns once the robot took it, a background copy watches it (log `~/m20_dock.log`; `--foreground` watches here)                                |
| `m20tool undock`                                       | leave the dock, then stand                                                                                                                                                                                                              |
| `m20tool stop`                                         | zero velocity (regular mode only; in navigation mode use `lie_down`)                                                                                                                                                                    |
| `m20tool mode`                                         | vendor mode, rust mode or mixed: each vendor DrDDS unit on GOS, AOS and NOS, enabled/masked, running (read-only)                                                                                                                        |
| `m20tool rust_mode [--dry-run]`                        | every vendor DrDDS service disabled, masked and stopped, at boot too: only dimos runs (below)                                                                                                                                           |
| `m20tool vendor_mode [--dry-run]`                      | the vendor services back as they were (unmask, enable, start)                                                                                                                                                                           |
| `m20tool boot_mode rust\|vendor [--now] [--dry-run]`   | which stack the dog boots into (below); nothing started or stopped unless `--now`, which also switches the running dog (rust only while it lies, sits or is docked)                                                                     |
| `m20tool launch_m20 [--wait <s>]`                      | on GOS: restart `m20-run.service` (the m20 run with rust mode's args + `~/.config/m20tool/m20_run_args`, minus what the checkout lacks) and wait until it runs; fails with its last lines. A run the service didn't start is left alone |
| `m20tool update [changes] [--release <v>] [--lang zh]` | the vendor's software update: the dog's release vs the cloud's (or a staged one): each board's packages, the motor firmware, the handheld app, the release notes (read-only; below)                                                     |
| `m20tool update set-key [--key-file <json>]`           | one-time: the vendor cloud's access + secret key onto AOS (`/var/opt/robot/data/m20tool/ota_cloud_key`, root only)                                                                                                                      |
| `m20tool update download [--from <dir>] [--app]`       | stage a release on AOS (`/var/opt/robot/data/ota_<version>`), md5-checked                                                                                                                                                               |
| `m20tool update apply nos\|gos\|aos\|ecan [--dry-run]` | install one part of the staged release, after its checks, a warning and a typed confirmation                                                                                                                                            |
| `m20tool update all [--dry-run]`                       | all of it in the vendor's order, each part verified before the next; stops at the first failure                                                                                                                                         |
| `m20tool update rollback [--dry-run]`                  | the release the dog ran before, put back the same way                                                                                                                                                                                   |

Every command also takes these, for a dog whose passwords were changed (the defaults are every M20's):

| Option                          | Default    | What                                                                                                                              |
| ------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `--board-password <password>`   | `'`        | every board's login and AOS's / NOS's sudo: ssh before our key is there, the board steps' sudo, `boot_mode`, the restart commands |
| `--hotspot-password <password>` | `12345678` | the dog's hotspot (AP mode) password, as the instructions print it (m20tool never joins the hotspot itself)                       |

An override never prints (plans, dry runs, logs and errors show `********`). It reaches a board only over ssh's stdin:
the board steps get it in their JSON parameters, a command a laptop runs on GOS over ssh (`rust_mode`, `boot_mode`, ...)
gets it as `M20_BOARD_PASSWORD`. (UDP 10.21.31.103:30000, TCP 30001 for the usage mode), through
`../backend/basic_server.ts`, the same protocol code M20 Ctrl uses. On GOS and AOS they need no arguments. On a laptop
they go straight to 10.21.31.103 when it answers (the dog's hotspot), else run the same command on GOS over ssh (the
cable, 10.21.31.104, then Tailscale `m20-gos`). `--host` / `M20_HOST` pick the address; `--dry-run` prints every frame
(address, port, JSON, header) and sends nothing. `status` and `battery` send only the heartbeat.

A port of the Python `m20` CLI, keeping its sequences and gotchas: the robot resets its usage mode to regular (and the
gait to Basic) on every sit->stand and on undock, so the mode is set after standing; the axis command's floats go out as
`0.0` (basic_server drops `"X":0`); a gait sent during a mode reset is dropped, so it confirms Basic, then sends the
gait again on a miss. On the boards it is `/usr/local/bin/m20tool`, which M20 Ctrl and the Controller's action buttons
call; an install removes the old `~/.local/bin/m20` wrapper (any other `m20` there is left alone).

## Vendor mode / rust mode

`rust_mode` turns off, on all three boards, every vendor service that speaks DrDDS, plus our drdds-zenoh-bridge on NOS:
`systemctl disable`, `mask` (so nothing, M20 Ctrl's restart buttons included, can start them) and `stop`, so it holds
across reboots. Then the robot can't stand: rl_deploy (the walking controller) and basic_server are off, and it doesn't
charge on the dock (rl_deploy enables charging, charge_manager docks). The list is `VENDOR_UNITS` in `modes.ts`: NOS
charge_manager, reflective_column, handler; AOS basic_server, rl_deploy; NOS drdds-zenoh-bridge, localization, rsdriver,
yesense, cpunode; AOS height_map_nav, lio_perception, rsdriver, yesense, gps_node, ctrlmcu, cpunode; GOS cpunode,
encryption_node, stopped in that order (whatever moves the robot first; rl_deploy before the bridge). `vendor_mode`
starts them in the reverse order, so localization and the bridge are up before rl_deploy starts.

It refuses unless basic_server reports the robot sitting, idle or damped (not entering or leaving the dock), or on the
dock; with basic_server silent, only while rl_deploy isn't running. `--force` skips that. Each unit's state before the
first switch (enabled / disabled) is saved on its board in `~/.local/state/m20tool/vendor_units` (the previous copy as
`.bak`), and `vendor_mode` puts back exactly that. Every step is idempotent: a rerun finishes a half-done switch. Never
touched: PTP (ptp4l / phc2sys), the vendor's start.service (it also rewrites the PTP units), rte_checker,
network-safety, m20-camera, dimos hosts, Desktop, Tailscale. It runs on the boards; on a laptop it runs on GOS over ssh.
The bridge is also the zenoh router at tcp/10.21.31.106:7447 that AOS's m20-camera and GOS's `ZENOH_CONNECT`
(`/etc/profile.d/zenoh_connect.sh`) connect to: in rust mode something else has to listen there.

## The vendor's software update (m20tool update)

Deep Robotics updates the dog from their Android app; `m20tool update` does what the app does (read from the app,
1.5.26, and the 1.1.7 / 1.2.0.1 installers), but one board at a time and checked. It runs on GOS (from a laptop it runs
there over ssh), since AOS reboots during it. `vendor_update.ts` has the details; `vendor_update_test.ts` runs it
against a fake dog, and AOS's patched install.sh in a sandbox.

- The cloud: `http://installrun.deeprobotics.cn/<PRODUCT>/<DEVICE>/release_note.json` and
  `.../<VERSION>/<AOS|NOS|GOS|APP>/<file>`, each URL signed with the app's access + secret key (HMAC-SHA1, 5 min). The
  key is never in this repo: `m20tool update set-key` puts it on AOS once (root only), and m20tool reads it there. The
  dog says what it runs in AOS's `/var/opt/robot/release_note.json` (VERSION, each board's installer and md5, ECAN = the
  motor firmware, APP = the handheld's app, README = release notes, DEB_UPGRADE_STATUS / FIRMWARE_UPGRADE_STATUS).
- `download` stages a release on AOS in `/var/opt/robot/data/ota_<version>/` (the three installers, md5-checked, and its
  release_note.json), from the cloud or `--from` a folder on GOS.
- Each installer (`CA9B_103/104/106.debs`, for AOS / GOS / NOS) is a makeself archive of .deb packages and an
  install.sh. `changes` and every step read the packages and versions from the staged installers (makeself `--noexec`
  into /tmp, dpkg-deb), so a step counts as done only when every package is installed at its version.
- The app runs only AOS's installer, which ssh-copy-ids root's key to NOS and GOS, runs their installers there without
  checking how they went, installs AOS's packages, sets DEB_UPGRADE_STATUS 1, enables firmware_upgrade.service and
  reboots AOS; on that boot the service flashes the motor (ECAN) firmware and sets FIRMWARE_UPGRADE_STATUS 1.
  `m20tool update` keeps that order, one step at a time: `nos` and `gos` run their own installer on their board (as
  AOS's would), `aos` runs AOS's install.sh without its NOS/GOS part and with a check that exits before the status, the
  firmware service and the reboot unless every package landed, `ecan` waits for (or reruns) firmware_upgrade.service.
  Each install runs in a systemd unit on its board (`m20tool-ota-<BOARD>`, log `ota_<version>/install_<BOARD>.log`), so
  a dropped ssh never cuts dpkg off; a rerun waits for it or skips what is done.
- Before any step: the same product and device type, vendor mode (`m20tool boot_mode vendor --now`: the installers
  restart the vendor services, a masked one fails its package, and the flash needs rl_deploy, not our m20 run), the hard
  e-stop pressed (the release notes ask for it), a battery pack at 10 % or more (the app's floor), the installer's md5,
  room for it and its unpacked copy on its board, the steps before it done. Then a warning of what it touches (the
  packages old -> new, /boot's kernel and device trees, what its install.sh does besides, files changed since dpkg
  installed them, e.g. a hand-edited device tree), and you type the board's name.
- The first step saves what the dog ran (its release note, and its installers if AOS still has them in /var/opt/robot)
  as a staged release, which `rollback` installs the same way (dpkg -i takes older packages; packages new in the later
  release stay; whether the motor firmware flashes back to an older version is untested).
- Afterwards: NOS and GOS boot their new kernel and device tree at their next boot; `m20tool setup` puts our fixes back
  where the vendor's files replaced them, and `m20tool boot_mode rust --now` re-derives start.service's script from the
  new start.sh. dimos's M20 stack was tested against the old vendor software and motor firmware: test it on the bench.
- Not done: the handheld's app (`download --app` stages its apk on AOS); the app's older driver-firmware path
  (`/opt/robot/share/canfd/bin`, `driver_upgrade.sh`), which no M20 release note uses.

## setup

Every step has a read-only check, so a rerun does only what's missing, and `--dry-run` runs just the checks and prints
every step with the commands it would run (a step an earlier step's change would set off, like the sync after a new
stage, shows "would run after <step>"). `--skip <step-id>` (repeatable; the ids `m20tool setup-step` lists) leaves a
step out. A failed step doesn't stop setup: the rest run and the failures are listed at the end (exit 1). Only a step
the later ones need stops it: this computer's key on GOS / AOS, and network-safety before any Wi-Fi change. A
`/usr/local/bin/m20tool` that is bind-mounted (a wrapper) is left as it is.

1. Asks for the Wi-Fi network (SSID, password) the dog should join. Empty: leave its Wi-Fi alone.
2. **Phase 1**, over any way in (the dog's hotspot `CA9B_NO.<n>_5G` / `12345678` with a route to 10.21.31.0/24 via
   10.21.41.1, Tailscale, the rear Ethernet port): this computer's ssh key (made if missing) onto GOS, AOS and NOS (it
   does the `ssh-copy-id` itself, with the board password), docs on GOS and AOS for people and agents (below), the
   robot's own services ([below](#the-robots-own-services)), then the USB-Ethernet fallback on GOS (r8152 blacklisted,
   the RTL8153 adapter runs as cdc_ether at a fixed 192.168.3.2 plus DHCP, NAT for the other boards). Then it stops and
   asks for the direct cable: a USB-C to Ethernet adapter in GOS's USB-C port, on the side of the dog WITHOUT the
   battery slots, cabled to this computer.
3. **Phase 2**, rerun over the cable (this computer gets 192.168.3.1 on it until it reboots):
   - internet for the dog: this computer's, NATed (macOS pf anchor `com.apple/m20`; Linux iptables, else nft; until
     reboot); skipped when GOS already has internet. AOS gets a route via GOS for the rest of setup (removed at the
     end).
   - the clock: `real-time-offset` + its timer and a `phc2sys` drop-in on GOS and AOS (the robot's 2024 PTP time base
     stays; phc2sys gets the offset), AOS asking GOS over ssh as root. A hand-made PTP setup (another drop-in for
     phc2sys / ptp4l, e.g. `m20time.conf` with AOS's clock as the time master) is left alone: the time steps say so and
     skip.
   - the vendor's hotspot babysitter off: `host_start.sh`'s `loop_start_ap.sh` line commented out after a backup
     (`host_start.sh.orig-before-network-safety`); an older dead-man / hotspot-off flag undone.
   - network-safety on AOS (hotspot or Wi-Fi, always falling back to the hotspot; Deno 2.9.8 at /usr/local/bin/deno).
     It never joins an SSID on `ssidBlacklist` in its config.json (default `xfinitywifi`, which hard-hung AOS's 8821cu
     driver): those profiles get autoconnect off and are taken down if NetworkManager brings one up, on GOS too.
   - the DDS-flood firewall: UDP 7400-7700 dropped on wlan0 (INPUT, OUTPUT, FORWARD), in `office-nat`, which also shares
     AOS's Wi-Fi with GOS/NOS.
   - Tailscale on GOS (`m20-gos`) and AOS (`m20-aos`): the latest arm64 tarball, then `tailscale up` prints a login
     link.
   - Wi-Fi on both bands (radio on, no saved network pinned to one band).
   - GOS on all 8 cores: `isolcpus=4,5,6,7` blanked (same-length spaces, a backup kept) in the boot device tree that
     `extlinux.conf`'s `fdt` names, from the next reboot (setup never reboots), and no `CPUAffinity` in Desktop's
     drop-ins (one pinned all of dimos to the isolated cores, where it piled onto core 4).
   - joins the Wi-Fi from step 1: saved with autoconnect off (network-safety alone decides), network-safety restarted
     into Wi-Fi mode, then it waits for wlan0 to be on it and pings over wlan0.
   - GOS's RTL8851BU dongle (0bda:b851): the phone app's Wi-Fi Direct group and a link onto the same network, at once on
     one channel (`rtl8851bu serve --mode both`), from the user-space driver in
     [rtl8851bu_mac](https://github.com/jeff-hykin/rtl8851bu_mac), a static aarch64 binary that nix built and pushed to
     the dimos nix cache (R2). `usb_wifi.ts` downloads the pinned build over plain HTTPS (no nix here) and checks its
     hash; GOS gets `/usr/local/libexec/rtl8851bu/rtl8851bu`, `rtl8851bu-go.service`, a root-only
     `/etc/rtl8851bu/config` (rewritten only when it names another network: Desktop's `ctl connect` changes it too) and,
     once, a random group passphrase in `/etc/rtl8851bu-go/pw` and a random locally administered MAC in
     `/etc/rtl8851bu/mac` (the unit's `--mac-file`: dongles can share one efuse MAC, which gave two dogs the same DHCP
     address; the group uses it, the station a variant with another first byte). The old station-only `rtl8851bu.service` is stopped and
     removed. The group is `DIRECT-xy-m20` at 192.168.49.1 on `rtwlan0`; the link is `rtwlan1`, a fallback: only a
     default route at metric 4000 (GOS's kernel has no policy routing), so only sockets bound to it use it
     (`curl --interface rtwlan1`) until eth0's default goes away, and Tailscale's WireGuard UDP is dropped on it so
     Tailscale never prefers it. Desktop's mode (internet, direct, both) lives in `/var/lib/rtl8851bu/settings`, which
     setup leaves alone. `m20tool setup-step gos/usb-wifi --revert` stops and removes the unit (binary, network,
     passphrase and MAC stay). A new build: `deno run -A scripts/push_prebuilt.ts` in rtl8851bu_mac prints the three pins for
     `usb_wifi.ts`.
   - network-safety on GOS (the same compiled tool, role `gos`): GOS's default route via AOS on eth0, and the USB Wi-Fi
     dongle (always joined) taking over the default route and Tailscale while that path is down, back once it answers
     again (`~/readme/network_safety.md`); replaces the old `aos-uplink` service.
   - the dimos Hosts on GOS, AOS and NOS ([below](#the-dimos-hosts)), once GOS has internet.
   - m20tool itself on GOS and AOS (`/usr/local/bin/m20tool`, `~/.local/bin/m20`), then DimOS Desktop's networking
     override on GOS ([below](#desktops-wi-fi-page-gosnetworking-manager)).
4. Prints the dog's addresses and logins as an `~/.ssh/config` block.

The Wi-Fi password never shows: plans, dry runs, logs and errors print `********`, and it reaches AOS only over ssh's
stdin into a 0600 temp file the script reads and deletes at once, then nmcli's stdin (its edit mode), never a command
line, so it isn't in the boards' process list.

Docs on each board: `~/readme/README.md` (the boards, network layout and quirks, network-safety, the DDS-flood firewall,
m20tool, recovery; source `board_files/both/readme_README.md`), `~/AGENTS.md` (points there, plus the networking rules)
and `~/CLAUDE.local.md` (points to `~/AGENTS.md`). Each is a block between `<!-- m20tool:begin ... -->` /
`<!-- m20tool:end -->` lines: a rerun replaces only that block, and anything else in the file (or a file that was
already there) stays.

The files it puts on the boards are in `board_files/` (copied from the dog set up by hand in Nov 2026). Changed files
are backed up as `<file>.bak-m20tool-<time>` first.

## The robot's own services

Setup's phase 1 also does what dimos's `deploy/setup.sh` and `onboard/vendor_fixes` did by hand (both left dimos in Nov
2026). Each is a step `m20tool setup-step <id>` runs on its own and `m20tool setup-step <id> --revert` undoes (also
idempotent; `--dry-run` shows the commands). None restarts a vendor unit: what changes a unit's start takes effect at
its next start (a reboot, `vendor_mode`), since these units feed rl_deploy and restarting it drops a standing robot.

| Step                                                 | What                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Revert                                                                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `gos/chrony`, `aos/chrony`, `nos/chrony`             | dimos's old chrony clock sync out of `/etc/chrony/chrony.conf`: the `# dimos-m20-clock[-master] BEGIN/END` blocks removed, the `#dimos-disabled` pools back (the clock is PTP: ptp4l + phc2sys). chrony restarts only if it runs and its non-comment lines changed. NOS has no m20tool: plain sh + sed there (`chrony.ts`)                                                                                                                              | `chrony.conf.orig-before-m20tool` put back                                                                                                     |
| `gos/rsdriver`                                       | GOS's vendor lidar driver masked and stopped (NOS's drives the lidar), and an older dimos setup's `dimos-m20-fastdds-permissions` / shm-permission files removed                                                                                                                                                                                                                                                                                        | unmask, then enable / start as it was (saved in `~/.local/state/m20tool/before-setup-rsdriver.service`); nothing if it was masked before setup |
| `aos/old-camera`                                     | the old standalone camera relay `m20-camera.service` disabled and stopped (it holds /dev/video0 and /dev/video2; `dimos run m20` runs the cameras under its Hosts); its files stay                                                                                                                                                                                                                                                                      | enable / start as it was (`aos/camera-cores` pins it to cores 6-7 again)                                                                       |
| `aos/rockchip-media`                                 | `/etc/udev/rules.d/99-dimos-rockchip-media.rules`: `/dev/mpp_service`, `/dev/rga` and `/dev/dma_heap/*` video-group 0660 (root-only 0600 by default, and dimos's RockchipH264Cameras runs as `user`), `user` added to `video`, then `udevadm control --reload` and `udevadm trigger --action=change` on those devices                                                                                                                                   | the rule removed and the devices retriggered; `user` stays in `video`                                                                          |
| `gos/dimos-host-realtime`, `aos/dimos-host-realtime` | `<unit>.service.d/realtime.conf` for each of `dimos-host` / `dimos-host-router` the board has (`AmbientCapabilities=CAP_NET_RAW CAP_SYS_NICE`, `LimitRTPRIO=99`, `SupplementaryGroups=dialout video`), for boards installed with `install_dimos_host.sh`'s template before dimos 950c71b8b8: the M20 controller refuses to run unless its loops are SCHED_FIFO; on AOS `user` added to `dialout`. Daemon-reload only: the next Host restart picks it up | the drop-ins removed; `user` stays in `dialout`                                                                                                |
| `aos/vendor-cpuset`                                  | lio_perception, rsdriver, yesense and height_map_nav in a cgroup cpuset of cores 6-7 (`/opt/robot/vendor_fixes/in_cpuset.sh` in `<unit>.service.d/cpuset-6-7.conf`): their scripts pin them to 4-7, where they made rl_deploy's 1 kHz cycle on 4-5 run late                                                                                                                                                                                             | the drop-ins and the script removed                                                                                                            |
| `aos/ctrlmcu-hide-tailscale`                         | ctrlmcu with `LD_PRELOAD=/opt/robot/vendor_fixes/hide_tailscale.so` (`ctrlmcu.service.d/hide-tailscale.conf`): its IP guard exits on any .104/.106 address, which tailscale0 can be. The .so is committed, built on a laptop (`board_files/aos/vendor_fixes/build_hide_tailscale.sh`, zig)                                                                                                                                                              | the drop-in and the .so removed                                                                                                                |
| `aos/walking-policies`                               | the M20 walking policies: the 15 ONNX models in `board_files/aos/policies.zip` (inside m20tool) unpacked to `/var/opt/robot/data/m20_policies`, which `boot_mode rust` passes as `--m20controller.policy-dir` (`policies.ts`). Only missing or different models are written. The revert removes those files only                                                                                                                                        |                                                                                                                                                |
| `aos/ctrlmcu-frames`                                 | **opt-in, not in setup** (a debug aid): ctrlmcu in its `open-print` mode, every MCU frame in `/var/opt/robot/data/ctrlmcu_frames/ctrlmcu.log`, logrotate (20 MB x 5) checked hourly                                                                                                                                                                                                                                                                     | the drop-in, logrotate rule and cron job removed; the log stays                                                                                |

## The dimos Hosts

What dimos's `onboard/install_dimos_host.sh` did (same paths, unit names and ports), as setup steps at the end of phase
2 (GOS needs internet for `git lfs` and `uv sync`); `m20tool setup-step <id>` runs one. A step whose base isn't there
(no dimos checkout on GOS, nothing staged yet) is skipped, not failed. While a dimos run is up (`dimos status` in the
checkout shows one, or the M20 controller runs on GOS or AOS), the stage, the sync and the Host steps refuse ("a dimos
run is up; stop it first") and stay todo, so setup can't kill a live run. Native build outputs (`result`, `result-*`,
`target`) are never staged or synced: each board keeps the native binaries deployed to it (the boards never build them);
the stage removes any left in the staged copy, where they'd go stale.

| Step                               | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Revert                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `gos/dimos-host-stage`             | in the checkout (`--dimos-checkout`, default `/var/opt/robot/data/dimos`, the one the blueprint root runs from): `git lfs pull` of the M20 assets (the USD meshes; the boards have no git-lfs). Then the boards' copy at `/var/opt/robot/data/dimos_host`: the checkout's commit plus its uncommitted diff (a Host only takes fragments built from its own revision), its base venv (`uv sync --frozen --no-dev --no-default-groups`), the real meshes copied over the pointers and marked skip-worktree so git on the boards sees the same revision. Both venvs get `uv.lock`'s eclipse-zenoh back if they have another one (an older setup's patched wheel) | none                            |
| `gos/dimos-host-sync`              | first GOS's own ssh key (made if missing) onto AOS and NOS, then the staged copy, `~/.local/bin/uv` and uv's Pythons rsynced to AOS and NOS (`--delete`; `logs/`, `.env` and the native build outputs kept)                                                                                                                                                                                                                                                                                                                                                                                                                                                   | none                            |
| `gos/dimos-host`, `aos/dimos-host` | `dimos-host.service` (GOS's runs from the checkout, AOS's from the staged copy), enabled; restarted only when its unit changed, it isn't running, or it started before the staged revision                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | disabled, stopped, unit removed |
| `gos/m20-run-args`                 | `~/.config/m20tool/m20_run_args` on GOS when missing (yours: extra `dimos run m20` args, e.g. the premap), and the old rust_on / vendor_on scripts moved aside (.bak)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |                                 |
| `gos/m20-run`                      | `m20-run.service` on GOS (the unit file; enabled in place of the old `m20-autostart.service` if the dog boots that); `boot_mode` turns it on or off, nothing started here                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |                                 |
| `nos/dimos-host`                   | NOS (plain sh, no m20tool): `dimos-host.service` on :7448 beside the drdds bridge (vendor mode) and `dimos-host-router.service`, the robot's :7447 router (rust mode); the two conflict, and the one that fits whether the bridge runs now is enabled, the other disabled                                                                                                                                                                                                                                                                                                                                                                                     | both disabled, stopped, removed |

Every Host unit has `LimitMEMLOCK=infinity` (zenoh's shared memory mlocks its segments and silently drops samples past
the cap, eclipse-zenoh/zenoh#2788), `CAP_NET_RAW CAP_SYS_NICE`, `LimitRTPRIO=99` and the dialout + video groups (so
`*/dimos-host-realtime` adds nothing on boards installed this way). Where each Host runs is configuration, in one place
(`placementLines` in `dimos_host.ts`): `CPUAffinity=` and `HOST__CPUS` (the Host and its zenoh router; both the same
cores), `HOST__FRAGMENT_CPUS` (its fragments until their modules pin themselves; empty = every core), `Nice=`, and on
NOS's router `ZENOH_RUNTIME=(rx:(worker_threads:N))`. `CPUAffinity=` places the Host on any dimos; `HOST__CPUS` and
`HOST__FRAGMENT_CPUS` need a dimos with branch `jeff/feat/host_cpus`. `CPUAffinity=` is an affinity mask, not a cpuset,
so modules that pin themselves (the Airy drivers, dimSLAM: their `cpus`) still move to their own cores; on an older
dimos the other fragments stay on their Host's cores, on a newer one they move to `HOST__FRAGMENT_CPUS`. NOS's router
stays off 4-7: dimSLAM's filter has 4 alone, the Airy drivers 7, and with isolcpus anything unpinned that shared a core
there (the dock detector did, on 6) cost a quarter of the sweeps on their way to dimSLAM.

| Host         | `CPUAffinity=` / `HOST__CPUS`             | `HOST__FRAGMENT_CPUS` | Nice | rx threads |
| ------------ | ----------------------------------------- | --------------------- | ---- | ---------- |
| `gos`        | 0-7 (0-3,6-7 with dimSLAM on GOS)         | (every core)          | 10   | zenoh's    |
| `aos`        | 1-3                                       | (every core)          | 10   | zenoh's    |
| `nos`        | 0-3                                       | (every core)          | 10   | zenoh's    |
| `nos-router` | 0-3 (dimSLAM has 4-5, the Airy drivers 7) | 0-3                   | 0    | 4          |

The Host steps (`gos/dimos-host`, `aos/dimos-host`, `nos/dimos-host`) remove any `*.conf` in a Host unit's
`<unit>.service.d/` that m20tool didn't write (all but `*-dimos-host-realtime`'s `realtime.conf`): a hand-made one
overrides the placement (NOS's router once had an `rx.conf` with `CPUAffinity=4-7`, which put it on the Airy drivers'
core). The check lists them (so does a dry run), and the apply prints each one it removed.

`--host-cpus <host>=<cores>`, `--host-fragment-cpus <host>=<cores>`, `--host-nice <host>=<n>` (each repeatable) and
`--router-rx-threads <n>` change them, on `setup` and `setup-step`.

No patched zenoh: dimos turns zenoh's shared memory off (`zenoh_shm=False` in the m20 blueprint, dimos 5adaf86465), so
both venvs run `uv.lock`'s eclipse-zenoh from the package index. A venv with any other one (an older setup's patched
wheel) gets the locked one back (`uv pip install --reinstall --no-deps eclipse-zenoh==<locked>`).

Routing: every Host is its own zenoh router. AOS's only robot-LAN link is a ~5 MB/s USB adapter, so AOS dials NOS's
lidar-network port (10.21.33.106:7448) and listens only there; NOS dials GOS:7447. NOS:7447 is the router everything
else dials: the drdds-zenoh-bridge in vendor mode (NOS's Host is `dimos-host` on :7448), NOS's `dimos-host-router` in
rust mode. A `dimos run` on GOS dials GOS's own Host (tcp/127.0.0.1:7447).

`m20tool boot_mode rust` sets the next boot: the vendor units below (`switchUnits`: rust_mode's, ctrlmcu only when GOS's
dimos checkout runs `M20CtrlMcu` on AOS's /dev/ttyS3 and the run args don't pick `M20CtrlMcu=off`) and the log-only
rte_checker / serial-logger disabled (not masked, so `boot_mode vendor --now` can still start them), NOS's
`dimos-host-router` enabled in `dimos-host`'s place, AOS's start.service (PTP, Wi-Fi, eth2, log cleanup) through a
drop-in that leaves out the vendor RTSP camera server (it holds /dev/video0 and /dev/video2), and GOS's
`m20-run.service` enabled (in the old one-shot `m20-autostart.service`'s place). The run is what charges the dog (the
controller enables charging only while m20 runs). The first switch tars `/etc/systemd/system` to
`/etc/systemd/system.before-boot-mode.tar.gz` on each board. `boot_mode vendor` undoes all of it.

`m20-run.service` owns the m20 run, so it's up whenever the dog is in rust mode: it runs `m20tool m20_run` in the
foreground, which waits while any other dimos run is up (one from Desktop or a shell: the service steps aside, so two
runs never share the hardware), checks that GOS, AOS and NOS's Hosts answer on the checkout's commit, drops the run args
this checkout doesn't have (a `--choice` that `dimos run m20 --help` rejects, then options of modules its help doesn't
list; each one is logged), and runs
`dimos run m20 --m20controller.policy-dir=... --zenoh-connect tcp/127.0.0.1:7447
<m20_run_args>` until it ends. Once
every fragment is placed it watches the Hosts that hold one (`board_files/gos/m20_run_watch.py`, on the checkout's
Python): a Host whose liveliness token drops (a reboot, a `dimos-host` restart) or that says its fragment stopped ends
the run, so a board coming back gets a whole new run, not a run missing its fragment. Any end (a crash, Desktop's Stop,
a failed launch whose process stays up after it left dimos's registry, which m20_run stops) starts it again 10 s later
(`Restart=always`). To change its args, edit `m20_run_args` and `m20tool launch_m20`; to stop m20 for real,
`sudo systemctl stop m20-run.service` (setup's dimos Host steps ask for that). `journalctl -u m20-run -f` is the run's
log.

`--now` also switches the running dog. rust refuses while a dimos run is up, while basic_server doesn't report the dog
lying, sitting or docked (stopping rl_deploy drops a standing dog), when the checkout isn't what was staged for the
boards, or without AOS's policies; then it stops the units in order (what moves the legs first, the bridge, then the
drivers), swaps NOS's Host to the router, restarts AOS's and GOS's Hosts and starts `m20-run.service`. vendor stops
`m20-run.service` and any dimos run, waits for the controller to let go of the motor bus, and starts the units in
reverse order. From a laptop both run on GOS over ssh.

`m20tool rust_mode` / `vendor_mode` (above) switch the vendor DrDDS services themselves; its unit list is the one
dimos's rust-mode test (`onboard/rust_mode_test/rust_mode_test.sh`) stopped, plus ctrlmcu (the test left it alone only
because it crash-looped without `aos/ctrlmcu-hide-tailscale`).

## Desktop's Wi-Fi page (gos/networking-manager)

DimOS Desktop runs `~/.dimos/networking/manager` when it exists, instead of its own NetworkManager code (the contract:
dimos-desktop's `docs/networking_manager.md`): the phone app's Wi-Fi page shows the dog's connection, its saved networks
and what's in range, and over Bluetooth only, connects, forgets and reorders. GOS's only Wi-Fi is its USB dongle (the
phone's Wi-Fi Direct group; both are cards, below), so `gos/networking-manager` (in `install-on-dog` and setup; on its
own: `m20tool setup-step gos/networking-manager [--revert]`) puts a two-line script there that runs
`m20tool networking-manager`, and that runs the same command on AOS (`ssh user@10.21.31.103` with GOS's key, from
`gos/user-key`), as root through `sudo -S` for a change. AOS's m20tool must be this version too (`install-on-dog` does
both).

- `status`, `list`, `scan` only read (`nmcli`, `tailscale status` for internet, as network-safety judges it); `scan`
  lists what NetworkManager already has and asks for a fresh scan for next time, never while AOS hosts the hotspot.
- `connect <ssid>`, `forget <ssid>` and `power-save` are requests to AOS's network-safety
  (`m20-network-safety request ...`, run as root on AOS): its running loop carries them out between passes, and only
  after GOS's network-safety confirms a second way in (the dongle joined, internet and Tailscale's relay through it);
  otherwise it refuses with the reason (`not changing AOS's Wi-Fi without a second way in: ...`). A connect saves the
  login (autoconnect off), joins and holds it; on failure the new login is removed (or the old password put back) and
  the previous network rejoined. It finishes in the loop even if ssh drops. The password goes over ssh's stdin into a
  0600 file the root copy reads and deletes, then network-safety's stdin and nmcli's, never a command line.
- `forget` deletes the saved profiles for that SSID (never the hotspot's); `priority` (no live change) sets
  `connection.autoconnect-priority`, the order network-safety's Discovery now tries saved networks in (then signal).

Cards: `cards` lists two ordinary cards, the default first: AOS's wlan0 (`"default": true`: GOS's default route goes
through AOS) then GOS's RTL8851BU dongle when it's there (on GOS's USB as 0bda:b851, `/run/rtl8851bu.go.json`, its
control socket or `rtwlan0`). Each is named by its model from its USB manufacturer and product strings (AOS's
`Realtek 802.11ac NIC`, the dongle's `Realtek 802.11ax WLAN Adapter`; the chipset added in parentheses only when the
product is missing or generic), with `where` (`on AOS`/`on GOS`, shown as is), `generation` and `bands` from `iw phy`
(else the generation from the product's 802.11 standard, bands `[]`), and id `usb-<its MAC>`. Every other command takes
`--card <id>`: the dongle's go to its driver, the rest to AOS as above.

- AOS's card: bus and driver from AOS's sysfs, link speed, band and channel from NetworkManager's in-use network, power
  saving from `iw dev wlan0 get power_save`. `power-save on|off` sets it now with `iw` and on the active profile
  (`802-11-wireless.powersave`) for next time. Its mode is `internet` only (`mode` says why to anything else).
- The dongle: saved networks are Desktop's (its shared logins): `list` is empty, `forget`/`priority` do nothing here.
  `status`, `scan`, `connect`, `mode`, `power-save` go to the driver's control command below (the passphrase on its
  stdin). A driver without it (before the sta_go_concurrent build) still shows as a card from go.json (`direct`, or
  `internet` with only `rtwlan0`) whose mode and power saving say why they can't change.

The dongle driver's control command this expects (`rtl8851bu ctl <command>`, talking to the running service; tried with
`/usr/local/libexec/rtl8851bu/rtl8851bu-go`, then `.../rtl8851bu`, then `rtl8851bu` on PATH; a driver whose usage has no
`ctl` counts as none). Each prints one JSON object and exits 0, else non-zero with a reason as stderr's last line:

| command                                            | prints                                                                                                                                                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ctl card`                                         | its card object, as in dimos-desktop's `docs/networking_manager.md` (`bus: "usb"`, `id: usb-<MAC>`)                                                                                                                |
| `ctl status`                                       | as `manager status` (`interface`: the station's `rtwlan1` next to the group, the group's `rtwlan0` in mode `direct`)                                                                                               |
| `ctl scan`                                         | as `manager scan`                                                                                                                                                                                                  |
| `ctl connect <ssid> [--password-stdin] [--hidden]` | `{"ip": str\|null}` once joined (a failure puts the previous network back); it keeps only the current network's login, to rejoin after a restart (Desktop keeps the list)                                          |
| `ctl disconnect`                                   | `{}`                                                                                                                                                                                                               |
| `ctl mode <internet\|direct\|both>`                | `{}` once the service is back in that mode (it restarts, a few seconds): `direct` hosts the Wi-Fi Direct group (go.json as today), `both` joins and hosts at once on one channel (the group follows the network's) |
| `ctl power-save <on\|off>`                         | `{}`                                                                                                                                                                                                               |

## System commands it runs

Everything that Deno can do itself (files, backups, edits, the managed doc blocks, unpacking the Tailscale tarball,
finding processes in `/proc`, signals, internet checks with `fetch`, downloads) is done in Deno. What's left:

On the laptop (setup / install-on-dog):

- `ssh` (every board call; before our key is on a board, the board password comes from a throwaway `SSH_ASKPASS`
  script), `ssh-keygen` (only when there's no key), `sudo`
- macOS: `networksetup -listallhardwareports`, `ifconfig` (find the cable; add 192.168.3.1 as an alias),
  `route -n get default`, `sysctl -w net.inet.ip.forwarding=1`, `pfctl -a com.apple/m20 -f -`, `pfctl -E`
- Linux: `ip addr add`, `ip link set`, `sysctl -w net.ipv4.ip_forward=1`, `iptables` (else `nft`)

The robot commands spawn nothing, except `ssh` (running the command on GOS when basic_server doesn't answer from a
laptop) and a detached copy of m20tool itself (dock's background watcher).

Over ssh, before m20tool runs on a board: `/usr/local/bin/m20tool --version`, and when that isn't this version, the
upload of a temporary copy (`umask 077; cat > /tmp/m20tool-run-<id>; chmod 700 /tmp/m20tool-run-<id>`), which runs every
step and deletes itself at the end (`board-step cleanup`). NOS gets only the key, in plain shell (`mkdir`, `grep`).

On NOS, for `nos/chrony` (no m20tool there): `sudo -S sh -c` with `grep`, `cp -p`, `sed`, `cat`, `rm`,
`systemctl
is-active` / `restart chrony`.

On GOS and AOS, inside m20tool (`board-step`): `sudo` (root steps re-run themselves under `sudo -S`), `systemctl`,
`udevadm`, `usermod -aG video user` / `-aG dialout user`, `rmmod`, `ip`, `resolvectl`, `iptables -C` (check only),
`nmcli`, `iw list`, `ping -I wlan0`, `ssh-keygen` (AOS's root key, once; GOS's user key, once), `tailscale`, the dog's
own `/usr/local/bin/office-nat`, and `/usr/local/bin/m20tool --version`. For the dimos Hosts, on GOS as user: `git`
(`rev-parse`, `diff`, `init`, `config`, `fetch`, `checkout`, `apply`, `ls-files`, `update-index`, `lfs pull`),
`~/.local/bin/uv` (`sync`, `pip install`), `env`, `nice`, `sudo -n install -d` (only if it can't make the staging
folder), `ssh` and `rsync` to AOS / NOS (`sudo -S install -d` there, the board password on stdin).

On NOS, for `nos/dimos-host`: `sh` with `systemctl`, `cmp`, `cp`, `chmod`, `mktemp`, `cat`, `chown`, `rm` (as root
through `sudo -S` for the apply / revert), and `grep` / `echo` for GOS's key in `~/.ssh/authorized_keys`.

The services setup installs run their own commands (unchanged from the hand-built dog): `usb-ethernet-up` (`ip`,
`dhclient`, `iptables`, `sysctl`, `resolvectl`), `real-time-offset` (`phc_ctl`, `curl`, `ssh`,
`systemctl restart
phc2sys`), network-safety on AOS (`nmcli`, `iw`, `tailscale`, the vendor's `ap_start.sh`) and on GOS
(`ip route`, `ping -I`, `iptables` for Tailscale's port on the dongle, `resolvectl`, `curl --interface` for the
second-way-in check).

For Desktop's networking override (`m20tool networking-manager`): on GOS, `ssh` to AOS and the dongle's `rtl8851bu ctl`;
on AOS, `nmcli` (reads, `device wifi rescan`, `connection modify` for priority), `tailscale status
--json`, `sudo -S`,
and `m20-network-safety request` for every change to the link.

## Develop

- `deno task m20tool <args>` runs it from source; `deno task test` includes `m20tool/robot_test.ts` (every robot command
  against a stand-in basic_server, no robot), `m20tool/modes_test.ts` (rust_mode / vendor_mode against three fake
  boards' systemd: order, persistence, idempotence, the robot check) and `m20tool/vendor_setup_test.ts` (the robot's own
  steps and their reverts against fake boards; chrony against the live dog's three chrony.conf files, the Deno edit and
  NOS's sh giving the same file) and `m20tool/dimos_host_test.ts` (the Host units, NOS's vendor vs rust mode unit, and
  stage + sync + units against fake GOS / AOS / NOS: real git, fake git-lfs / uv / rsync / ssh, three runs idempotent)
  and `m20tool/networking_test.ts` (Desktop's networking override from GOS over a fake ssh to a fake AOS: nmcli,
  network-safety's systemctl, systemd-run; the password never on a command line, a failed join puts the old network
  back).
- `deno task m20tool-build` compiles all four targets into `m20tool/dist/`; `deno run -A m20tool/build.ts --release`
  also uploads them to the GitHub release `m20tool-v<VERSION>` (version: `dog.ts`, `install.sh`).
