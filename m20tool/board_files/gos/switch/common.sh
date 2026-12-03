# Shared by rust_on.sh / vendor_on.sh (GOS, as user); config.sh (from m20tool setup) has the paths, boards and units.
set -u
D=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
source "$D/config.sh"
# your own settings (MAP_FILE, RUN_ARGS additions); setup never overwrites this file
[ -f "$USER_CONF" ] && source "$USER_CONF"
mkdir -p "$LOG_DIR"
log() { echo "$(date +%H:%M:%S) $*" | tee -a "$LOG_DIR/switch.log"; }
ip_of() { case $1 in AOS) echo "$AOS" ;; NOS) echo "$NOS" ;; esac; }
SSH=(ssh -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR -o ConnectTimeout=10)
on() {
    local cmd="$2"
    [ "${3:-}" = root ] && cmd="printf '%s\\n' $(printf '%q' "$PW") | sudo -S -p '' bash -c $(printf '%q' "$2")"
    if [ "$1" = GOS ]; then bash -c "$cmd"; else "${SSH[@]}" "user@$(ip_of "$1")" "$cmd"; fi
}
dimos_up() { "$CHECKOUT/.venv/bin/dimos" status 2>/dev/null | grep -q 'Run ID'; }
ctl() { on AOS 'pgrep -x m20_controller_'; }
# dimos's code_revision: the commit, plus a digest of the uncommitted diff
revision() {
    local commit diff
    commit=$(git -C "$CHECKOUT" rev-parse HEAD) || return 1
    diff=$(git -C "$CHECKOUT" diff HEAD --full-index --no-ext-diff --no-color)
    if [ -n "$diff" ]; then echo "$commit+$(printf '%s' "$diff" | sha256sum | cut -c1-8)"; else echo "$commit"; fi
}
