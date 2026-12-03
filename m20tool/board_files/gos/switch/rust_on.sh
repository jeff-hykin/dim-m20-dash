# rust_on.sh [dimos run args...] (GOS, as user): vendor stack -> rust m20, dog down first; args go to `dimos run m20`; undo: vendor_on.sh
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"
cd "$CHECKOUT" || exit 1
log "=== RUST ON $*"
dimos_up && { log "a dimos run is up (stop it first: dimos stop), abort"; exit 1; }
pgrep -f '[d]imos.* run ' > /dev/null && { log "a dimos run process is up: $(pgrep -af '[d]imos.* run ' | cut -c1-120), abort"; exit 1; }
if on AOS 'pgrep -x rl_deploy > /dev/null'; then
    status=$(m20tool status 2>&1)
    echo "$status" | grep -qE '^motion: (idle|damping|sit|lying|power-on damping)' || { log "the dog isn't down ($(echo "$status" | grep '^motion')), abort"; exit 1; }
fi
# every Host must run the checkout's revision: the boards' copy is what gos/dimos-host-stage + gos/dimos-host-sync staged
[ "$(revision)" = "$(cat "$STAGED_REVISION" 2>/dev/null)" ] || { log "$CHECKOUT changed since it was staged for the boards (m20tool setup-step gos/dimos-host-stage, then gos/dimos-host-sync), abort"; exit 1; }
on AOS "ls $POLICY_DIR/*.onnx > /dev/null 2>&1" || { log "no walking policies in AOS's $POLICY_DIR (m20tool setup-step aos/walking-policies), abort"; exit 1; }

# dev units that hold the cameras or tap the motor bus, on dogs that have them
on AOS 'systemctl stop m20-shadow-guard.service m20-shadow.service m20-camera.service 2>/dev/null; true' root
for u in "${UNITS[@]}"; do
    read -r board unit <<< "$u"
    on "$board" "systemctl stop $unit" root
    if [ "$unit" = drdds-zenoh-bridge.service ]; then
        # NOS's Host becomes the robot's :7447 router in the bridge's place
        on NOS 'systemctl stop dimos-host.service; systemctl restart dimos-host-router.service' root
    fi
done
log "vendor units stopped; NOS router: $(on NOS 'systemctl is-active dimos-host-router.service')"
on AOS 'systemctl restart dimos-host.service' root
on GOS 'systemctl restart dimos-host.service' root
rev=$(git rev-parse --short=10 HEAD)
hosts() { ZENOH_CONNECT=$ZENOH_ROUTER timeout 20 .venv/bin/dimos host ls 2>/dev/null | grep -E '^(aos|gos|nos) '; }
for i in $(seq 1 40); do [ "$(hosts | grep -c "$rev")" = 3 ] && break; sleep 3; done
log "hosts: $(hosts | awk '{print $1, $3}' | tr '\n' ';')"

args=("${RUN_ARGS[@]}")
if [ -n "${MAP_FILE:-}" ]; then
    if [ -f "$MAP_FILE" ]; then args+=("--premapmodule.map-file=$MAP_FILE"); else log "MAP_FILE $MAP_FILE isn't there: running without a premap"; fi
fi
log "launch: dimos run m20 ${args[*]} $*"
setsid nohup .venv/bin/dimos run m20 "${args[@]}" "$@" > "$LOG_DIR/rust_run.out" 2>&1 < /dev/null &
for i in $(seq 1 60); do dimos_up && [ -n "$(on AOS 'pgrep -x yesense_imu')" ] && [ -n "$(ctl)" ] && break; sleep 2; done
sleep 3
dimos_up || { log "m20 did not start:"; tail -5 "$LOG_DIR/rust_run.out"; exit 1; }
log "=== RUST ON done: $(.venv/bin/dimos status | grep 'Run ID')"
