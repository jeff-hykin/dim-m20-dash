# vendor_on.sh (GOS, as user): rust m20 -> vendor stack (rl_deploy owns the motors). The dog must be sitting or lying.
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"
cd "$CHECKOUT" || exit 1
log "=== VENDOR ON"
dimos_up && { .venv/bin/dimos stop > /dev/null 2>&1; log "dimos run stopped"; }
# the controller lets go of the motor bus as it stops
for i in $(seq 1 30); do [ -z "$(ctl)" ] && break; sleep 1; done
[ -n "$(ctl)" ] && { log "controller still up: SIGKILL"; on AOS "kill -9 $(ctl | tr '\n' ' ')" root; sleep 1; }
for (( i=${#UNITS[@]}-1; i>=0; i-- )); do
    read -r board unit <<< "${UNITS[$i]}"
    [ "$unit" = drdds-zenoh-bridge.service ] && on NOS 'systemctl stop dimos-host-router.service' root
    on "$board" "systemctl start $unit" root
    [ "$unit" = drdds-zenoh-bridge.service ] && on NOS 'systemctl start dimos-host.service' root
    if [ "$unit" = rl_deploy.service ]; then
        for j in $(seq 1 30); do on AOS 'pgrep -x rl_deploy > /dev/null' && break; sleep 1; done
    fi
done
bad=""; for u in "${UNITS[@]}"; do read -r board unit <<< "$u"; [ "$(on "$board" "systemctl is-active $unit")" = active ] || bad="$bad $board:$unit"; done
log "=== VENDOR ON done; rl_deploy pid $(on AOS 'pgrep -x rl_deploy'); not active:${bad:- none}"
