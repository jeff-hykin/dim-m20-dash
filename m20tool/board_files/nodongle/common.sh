# shellcheck shell=bash
# Shared by nodongle_on.sh / nodongle_off.sh (GOS, as user). Everything they change goes through act(), which with
# --dry-run prints "WOULD run on <board>: ..." instead; the checks (look()) always run, they only read.
set -u
D=$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)
source "$D/nodongle.conf"
DRY=0
for arg in "$@"; do [ "$arg" = --dry-run ] && DRY=1; done
# AOS's sudo (every M20's board password is a single apostrophe; m20tool's --board-password / M20_BOARD_PASSWORD)
PW=${M20_BOARD_PASSWORD:-"'"}
LOG_DIR=$HOME/.local/state/nodongle
LOG=$LOG_DIR/switch.log
mkdir -p "$LOG_DIR"
log() { echo "$(date +%H:%M:%S) $*" | tee -a "$LOG"; }
SSH=(ssh -o BatchMode=yes -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR -o ConnectTimeout=10)

# on <GOS|AOS> <command> [root]: run a shell command there (GOS: here)
on() {
    local cmd="$2"
    if [ "${3:-}" = root ]; then
        if [ "$1" = GOS ]; then
            cmd="sudo -n bash -c $(printf '%q' "$2")"
        else
            cmd="printf '%s\\n' $(printf '%q' "$PW") | sudo -S -p '' bash -c $(printf '%q' "$2")"
        fi
    fi
    if [ "$1" = GOS ]; then bash -c "$cmd"; else "${SSH[@]}" "user@$AOS" "$cmd"; fi
}
look() { on "$@"; }
act() {
    if [ $DRY = 1 ]; then
        echo "WOULD run on $1${3:+ as root}: $2"
    else
        log "$1${3:+ (root)}: $2"
        on "$@"
    fi
}

# Run the rest detached (setsid), following its log: pinning the office band drops AOS's Wi-Fi for a few seconds, and
# with it a Tailscale ssh into GOS; the switch must not die half way when that ssh does.
detach() {
    [ $DRY = 1 ] && return 0
    [ -n "${NODONGLE_DETACHED:-}" ] && return 0
    local out=$LOG_DIR/last_run.out
    : > "$out"
    rm -f "$LOG_DIR/last_run.status"
    NODONGLE_DETACHED=1 setsid nohup "$0" "$@" > "$out" 2>&1 < /dev/null &
    local pid=$!
    echo "running detached (pid $pid; output $out, log $LOG)"
    tail --pid=$pid -n +1 -f "$out"
    wait $pid 2> /dev/null
    exit "$(cat "$LOG_DIR/last_run.status" 2> /dev/null || echo 1)"
}
finish() {
    echo "$1" > "$LOG_DIR/last_run.status"
    exit "$1"
}

unit_active() { look "$1" "systemctl is-active --quiet $2"; }
unit_installed() { look "$1" "[ -e /etc/systemd/system/$2 ]"; }
# install <board> <unit>: the staged unit into /etc/systemd/system when it differs (never enabled)
install_unit() {
    if ! look "$1" "cmp -s $STAGE/${1,,}/$2 /etc/systemd/system/$2"; then
        act "$1" "install -m 644 $STAGE/${1,,}/$2 /etc/systemd/system/$2 && systemctl daemon-reload" root
    fi
}
remove_unit() {
    if unit_installed "$1" "$2"; then
        act "$1" "rm -f /etc/systemd/system/$2 && systemctl daemon-reload && systemctl reset-failed $2 2>/dev/null; true" root
    fi
}
