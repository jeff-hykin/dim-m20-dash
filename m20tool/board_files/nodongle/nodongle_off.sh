#!/bin/bash
# nodongle_off.sh [--dry-run] [--reconnect-office] (GOS, as user): back to today's phone link, GOS's RTL8851BU dongle
# (README.md). Stops and removes everything nodongle_on.sh started or installed, puts the office profile's band back,
# and starts rtl8851bu-go / rtl8851bu-bt. Safe to run any time, any number of times.
# --reconnect-office: also rejoin the office network now, so wlan0 can go back to 5 GHz (a few seconds' drop); without
# it the restored band applies at the next join.
source "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/common.sh"
RECONNECT=0
for arg in "$@"; do [ "$arg" = --reconnect-office ] && RECONNECT=1; done
detach "$@"
log "=== NODONGLE OFF$([ $DRY = 1 ] && echo ' (dry run: nothing changes)')"

# ---- AOS: the advertiser and the group go (the group's ExecStopPost removes its route, proxy ARP and iptables rules)
for unit in nodongle-ble nodongle-group; do
    unit_active AOS $unit.service && act AOS "systemctl stop $unit.service" root
done
# whatever a crashed or never-installed run left (prints nothing when there is nothing)
if look AOS "[ -x $STAGE/aos/nodongle-group ]"; then
    leftovers=$(look AOS "$STAGE/aos/nodongle-group cleanup --dry-run 2>/dev/null | grep '^WOULD'" root)
    [ -n "$leftovers" ] && act AOS "$STAGE/aos/nodongle-group cleanup" root
fi
remove_unit AOS nodongle-ble.service
remove_unit AOS nodongle-group.service

# ---- AOS: the office profile's band as it was before nodongle_on.sh
if look AOS "[ -e $STAGE/office-band.before ]"; then
    before=$(look AOS "cat $STAGE/office-band.before")
    band=$(look AOS "nmcli -g 802-11-wireless.band connection show $OFFICE_PROFILE")
    [ "$band" != "$before" ] && act AOS "nmcli connection modify $OFFICE_PROFILE 802-11-wireless.band '$before'" root
    act AOS "rm -f $STAGE/office-band.before" root
    if [ $RECONNECT = 1 ] && [ "$(look AOS "nmcli -g GENERAL.CONNECTION device show wlan0")" = "$OFFICE_PROFILE" ]; then
        act AOS "nmcli connection up $OFFICE_PROFILE ifname wlan0" root
    fi
fi

# ---- GOS: nodongle0 and Desktop's state file go, then the dongle's group and Bluetooth come back
unit_active GOS nodongle-gos.service && act GOS "systemctl stop nodongle-gos.service" root
if [ -x "$STAGE/gos/nodongle-gos" ]; then
    leftovers=$(look GOS "$STAGE/gos/nodongle-gos down --dry-run 2>/dev/null | grep '^WOULD'" root)
    [ -n "$leftovers" ] && act GOS "$STAGE/gos/nodongle-gos down" root
fi
remove_unit GOS nodongle-gos.service
# the dongle back to its own mode (its group again)
if look GOS "[ -e $DONGLE_DROPIN ]"; then
    act GOS "rm -f $DONGLE_DROPIN && rmdir --ignore-fail-on-non-empty ${DONGLE_DROPIN%/*} && systemctl daemon-reload && systemctl restart rtl8851bu-go" root
fi
for unit in rtl8851bu-go rtl8851bu-bt; do
    # only what is enabled today (both are on the M20 this was written for)
    if look GOS "systemctl is-enabled --quiet $unit"; then
        unit_active GOS $unit || act GOS "systemctl start $unit" root
    fi
done

[ $DRY = 1 ] && { log "=== dry run done"; finish 0; }
log "waiting for the dongle's group (up to 30 s)"
for _ in $(seq 1 15); do [ -s /run/rtl8851bu.go.json ] && ip -4 addr show | grep -q " $GOS_GROUP_IP/24" && break; sleep 2; done
log "GOS: $(ip -br addr | grep "$GOS_GROUP_IP" | tr -s ' '); rtl8851bu-go $(systemctl is-active rtl8851bu-go), rtl8851bu-bt $(systemctl is-active rtl8851bu-bt)"
log "AOS: route to $GOS_GROUP_IP: $(look AOS "ip route show $GOS_GROUP_IP/32" | tr -d '\n' || true)$(look AOS "iptables -S | grep -c -- '--comment nodongle'" root) nodongle rules; p2p0 $(look AOS "iw dev $GROUP_IF info | awk '/type/ {print \$2}'")"
if [ -s /run/rtl8851bu.go.json ]; then
    log "=== NODONGLE OFF done"
    finish 0
fi
log "=== the dongle's group isn't up yet: journalctl -u rtl8851bu-go"
finish 1
