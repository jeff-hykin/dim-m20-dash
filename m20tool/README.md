# m20tool

Set up and operate a Deep Robotics M20 (Lynx) robot dog: one Deno-compiled binary, no other dependencies. It lives in
the M20 Ctrl repo but installs on its own:

```sh
curl -fsSL https://raw.githubusercontent.com/jeff-hykin/dim-m20-dash/main/m20tool/install.sh | sh
```

Linux x86_64 / aarch64 (glibc; the dog's boards are aarch64, glibc 2.31) and macOS x86_64 / arm64. It installs to
`/usr/local/bin` (sudo if needed), else `~/.local/bin`; `M20TOOL_INSTALL_DIR` picks the folder.

`m20tool help` (or `--help`) is how to reach the dog: the boards, their addresses and logins, the hotspot (AP mode), the
direct cable.

## Commands

| Command                                            | What                                                                                                                                                                                                     |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `m20tool help`                                     | boards, addresses, passwords, ways in, AP mode vs Wi-Fi                                                                                                                                                  |
| `m20tool setup [--dry-run]`                        | set a dog up from a laptop (below); asks for the Wi-Fi to join first                                                                                                                                     |
| `m20tool install-on-dog [--dry-run]`               | install this m20tool and the docs on GOS and AOS                                                                                                                                                         |
| `m20tool setup-step [<id>] [--revert] [--dry-run]` | one setup step on its own (check first), or undo it; no id lists them (below)                                                                                                                            |
| `m20tool status`                                   | motion state, gait, usage mode, charge, battery, errors (read-only)                                                                                                                                      |
| `m20tool battery`                                  | both battery packs and the charge state (read-only)                                                                                                                                                      |
| `m20tool stand`                                    | ready for dimos: Stand, RL Control, navigation mode, agile stairs gait                                                                                                                                   |
| `m20tool direct`                                   | ready for axis driving: Stand, RL Control, regular mode, Basic gait                                                                                                                                      |
| `m20tool lie_down`                                 | zero velocity, then Sit                                                                                                                                                                                  |
| `m20tool dock`                                     | start autonomous charging (standing ~2 m in front of the dock, facing both reflectors); returns once the robot took it, a background copy watches it (log `~/m20_dock.log`; `--foreground` watches here) |
| `m20tool undock`                                   | leave the dock, then stand                                                                                                                                                                               |
| `m20tool stop`                                     | zero velocity (regular mode only; in navigation mode use `lie_down`)                                                                                                                                     |
| `m20tool mode`                                     | vendor mode, rust mode or mixed: each vendor DrDDS unit on GOS, AOS and NOS, enabled/masked, running (read-only)                                                                                         |
| `m20tool rust_mode [--dry-run]`                    | every vendor DrDDS service disabled, masked and stopped, at boot too: only dimos runs (below)                                                                                                            |
| `m20tool vendor_mode [--dry-run]`                  | the vendor services back as they were (unmask, enable, start)                                                                                                                                            |

The robot commands talk to the vendor's basic_server on AOS (UDP 10.21.31.103:30000, TCP 30001 for the usage mode),
through `../backend/basic_server.ts`, the same protocol code M20 Ctrl uses. On GOS and AOS they need no arguments. On a
laptop they go straight to 10.21.31.103 when it answers (the dog's hotspot), else run the same command on GOS over ssh
(the cable, 10.21.31.104, then Tailscale `m20-gos`). `--host` / `M20_HOST` pick the address; `--dry-run` prints every
frame (address, port, JSON, header) and sends nothing. `status` and `battery` send only the heartbeat.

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

## setup

Every step has a read-only check, so a rerun does only what's missing, and `--dry-run` runs just the checks and prints
every step with the commands it would run.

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
     stays; phc2sys gets the offset), AOS asking GOS over ssh as root.
   - the vendor's hotspot babysitter off: `host_start.sh`'s `loop_start_ap.sh` line commented out after a backup
     (`host_start.sh.orig-before-network-safety`); an older dead-man / hotspot-off flag undone.
   - network-safety on AOS (hotspot or Wi-Fi, always falling back to the hotspot; Deno 2.9.8 at /usr/local/bin/deno).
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
   - GOS's uplink through AOS's Wi-Fi (`aos-uplink`), once AOS has internet.
   - m20tool itself on GOS and AOS (`/usr/local/bin/m20tool`, `~/.local/bin/m20`).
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
| `aos/ctrlmcu-frames`                                 | **opt-in, not in setup** (a debug aid): ctrlmcu in its `open-print` mode, every MCU frame in `/var/opt/robot/data/ctrlmcu_frames/ctrlmcu.log`, logrotate (20 MB x 5) checked hourly                                                                                                                                                                                                                                                                     | the drop-in, logrotate rule and cron job removed; the log stays                                                                                |

`m20tool rust_mode` / `vendor_mode` (above) switch the vendor DrDDS services themselves; its unit list is the one
dimos's rust-mode test (`onboard/rust_mode_test/rust_mode_test.sh`) stopped, plus ctrlmcu (the test left it alone only
because it crash-looped without `aos/ctrlmcu-hide-tailscale`).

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
`nmcli`, `iw list`, `ping -I wlan0`, `ssh-keygen` (AOS's root key, once), `tailscale`, the dog's own
`/usr/local/bin/office-nat`, and `/usr/local/bin/m20tool --version`.

The services setup installs run their own commands (unchanged from the hand-built dog): `usb-ethernet-up` (`ip`,
`dhclient`, `iptables`, `sysctl`, `resolvectl`), `real-time-offset` (`phc_ctl`, `curl`, `ssh`,
`systemctl restart
phc2sys`), network-safety (`nmcli`, `iw`, `tailscale`, the vendor's `ap_start.sh`).

## Develop

- `deno task m20tool <args>` runs it from source; `deno task test` includes `m20tool/robot_test.ts` (every robot command
  against a stand-in basic_server, no robot), `m20tool/modes_test.ts` (rust_mode / vendor_mode against three fake
  boards' systemd: order, persistence, idempotence, the robot check) and `m20tool/vendor_setup_test.ts` (the robot's own
  steps and their reverts against fake boards; chrony against the live dog's three chrony.conf files, the Deno edit and
  NOS's sh giving the same file).
- `deno task m20tool-build` compiles all four targets into `m20tool/dist/`; `deno run -A m20tool/build.ts --release`
  also uploads them to the GitHub release `m20tool-v<VERSION>` (version: `dog.ts`, `install.sh`).
