#!/bin/bash
# nodongle_on.sh [--dry-run] (GOS, as user): the phone link moves from GOS's RTL8851BU dongle to AOS's own radio
# (README.md). Runtime only: nothing is enabled, so a reboot of GOS and AOS is back to the dongle. Undo: nodongle_off.sh.
# Every step checks first and changes only what isn't so already, so running it twice changes nothing the second time.
source "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/common.sh"
detach "$@"
log "=== NODONGLE ON$([ $DRY = 1 ] && echo ' (dry run: nothing changes)')"

# ---- preflight: the same staged files on both boards, AOS's p2p0, network-safety
here=$(cat "$STAGE/STAGED" 2> /dev/null)
there=$(look AOS "cat $STAGE/STAGED 2>/dev/null")
[ -n "$here" ] && [ "$here" = "$there" ] || { log "GOS and AOS have different staged files (GOS: ${here:-none}, AOS: ${there:-none}): run stage.sh first"; finish 1; }
look AOS "[ -e /sys/class/net/$GROUP_IF ]" || { log "AOS has no $GROUP_IF (the Realtek driver's second interface): abort"; finish 1; }
if look AOS "grep -qs groupStateFile /usr/local/libexec/m20-network-safety /home/user/readme/network_safety/main.js" root; then
    log "network-safety on AOS knows the group: it counts group clients as in use and won't start its hotspot over it"
else
    log "WARNING: network-safety on AOS predates the group (README.md, network-safety). Until it's updated: if AOS loses"
    log "  its Wi-Fi, network-safety's hotspot can't start while the group holds the radio's one AP slot (it retries,"
    log "  then searches for Wi-Fi again), and phone clients don't count as 'in use'. Fine for a watched test."
fi

# ---- GOS: the dongle drops its group but stays on the office Wi-Fi (the way in that doesn't need AOS's wlan0), its
# Bluetooth stops. The mode is a runtime drop-in (gone at reboot), never the dongle's saved settings.
if look GOS "grep -q '^ExecStart=.* serve ' $DONGLE_UNIT"; then
    if ! look GOS "[ -e $DONGLE_DROPIN ]"; then
        start=$(look GOS "grep '^ExecStart=' $DONGLE_UNIT" | sed -e 's/ --mode [a-z]*//' -e 's/$/ --mode internet --settings \/run\/rtl8851bu-nodongle.settings/')
        act GOS "mkdir -p ${DONGLE_DROPIN%/*} && printf '[Service]\nExecStart=\n%s\n' '$start' > $DONGLE_DROPIN && systemctl daemon-reload && systemctl restart rtl8851bu-go" root
    fi
else
    log "WARNING: rtl8851bu-go isn't 'serve' (no station beside the group): stopping it, so no way in through the dongle"
    unit_active GOS rtl8851bu-go && act GOS "systemctl stop rtl8851bu-go" root
fi
unit_active GOS rtl8851bu-bt && act GOS "systemctl stop rtl8851bu-bt" root
if [ $DRY = 0 ] && look GOS "[ -e $DONGLE_DROPIN ]"; then
    log "waiting for the dongle's station (up to 60 s)"
    for _ in $(seq 1 30); do [ ! -e /run/rtl8851bu.go.json ] && "$DONGLE_BIN" ctl status 2> /dev/null | grep -q '"connected": true' && break; sleep 2; done
    log "dongle: $("$DONGLE_BIN" ctl status 2>&1 | tail -1)"
fi
# with the bridge gone, a raw controller BlueZ might pick up would advertise Desktop's handshake beside AOS's
for adapter in $(look GOS "ls /sys/class/bluetooth 2>/dev/null"); do
    if look GOS "btmgmt -i $adapter info 2>/dev/null | grep -q 'current settings:.* powered'" root; then
        act GOS "btmgmt -i $adapter power off" root
    fi
done

# ---- AOS: units (written, not enabled), the office band, the group, the advertiser
install_unit AOS nodongle-group.service
install_unit AOS nodongle-ble.service
if [ -n "$PIN_OFFICE_BAND" ]; then
    band=$(look AOS "nmcli -g 802-11-wireless.band connection show $OFFICE_PROFILE")
    if [ "$band" != "$PIN_OFFICE_BAND" ]; then
        # the profile's band before the pin, once (nodongle_off.sh puts it back)
        look AOS "[ -e $STAGE/office-band.before ]" || act AOS "echo '$band' > $STAGE/office-band.before" root
        act AOS "nmcli connection modify $OFFICE_PROFILE 802-11-wireless.band $PIN_OFFICE_BAND" root
    fi
    # on the office now, on a channel the group can't share (5 GHz DFS): rejoin it on the pinned band (a few seconds)
    on_office=$(look AOS "nmcli -g GENERAL.CONNECTION device show wlan0")
    freq=$(look AOS "iw dev wlan0 link | awk '/freq:/ {print int(\$2)}'")
    case "$PIN_OFFICE_BAND:$freq" in
        bg:2*|a:5*|*:) ;;
        *)
            if [ "$on_office" = "$OFFICE_PROFILE" ]; then
                log "wlan0 is on $freq MHz: rejoining $OFFICE_PROFILE on band $PIN_OFFICE_BAND (AOS's Wi-Fi drops for a few seconds)"
                act AOS "nmcli connection up $OFFICE_PROFILE ifname wlan0" root
            else
                log "wlan0 is on ${on_office:-nothing} ($freq MHz), not $OFFICE_PROFILE: the band pin applies when network-safety next joins it"
            fi
            ;;
    esac
fi
unit_active AOS nodongle-group.service || act AOS "systemctl start nodongle-group.service" root

# ---- GOS: 192.168.49.1 on nodongle0, Desktop's state file from the AOS group
install_unit GOS nodongle-gos.service
unit_active GOS nodongle-gos.service || act GOS "systemctl start nodongle-gos.service" root

unit_active AOS nodongle-ble.service || act AOS "systemctl start nodongle-ble.service" root

# ---- network-safety: it reads $RUN_DIR/group.json on AOS every pass; there is nothing to call or restart

[ $DRY = 1 ] && { log "=== dry run done"; finish 0; }
log "waiting for the group (up to 60 s)"
for _ in $(seq 1 30); do look AOS "[ -s $RUN_DIR/group.json ]" && break; sleep 2; done
log "AOS: $(look AOS "$STAGE/aos/nodongle-group status" root | tr '\n' ' ')"
log "GOS: $(ip -br addr show "$GOS_GROUP_DEV" 2>/dev/null); phone link: $(ss -ltn | awk -v ip="$GOS_GROUP_IP" '$4 ~ ip {print $4}' | tr '\n' ' ')"
log "BLE: $(look AOS "python3 $STAGE/aos/nodongle-ble.py --print" | tr '\n' ' ')"
if look AOS "[ -s $RUN_DIR/group.json ]"; then
    log "=== NODONGLE ON done"
    finish 0
fi
log "=== the group isn't up yet: journalctl -u nodongle-group on AOS (nodongle_off.sh goes back)"
finish 1
