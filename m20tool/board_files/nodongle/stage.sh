#!/bin/bash
# stage.sh [gos-ssh-target] (a laptop): copy this folder to /var/opt/robot/data/nodongle on GOS and AOS (AOS through
# GOS). Copies files only: no unit is installed, enabled or started. AOS's group passphrase (made on the first
# nodongle_on.sh, kept in the staging folder) and office-band.before stay.
set -eu
GOS_TARGET=${1:-user@m20-gos}
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
source "$HERE/nodongle.conf"
PW=${M20_BOARD_PASSWORD:-"'"}
revision="$(git -C "$HERE" rev-parse --short=10 HEAD 2>/dev/null || echo unknown)"
tarball=$(mktemp -t nodongle.XXXXXX)
trap 'rm -f "$tarball"' EXIT
COPYFILE_DISABLE=1 tar -C "$HERE" --exclude '__pycache__' --exclude '.DS_Store' --no-xattrs -czf "$tarball" .
# the files' digest, so the switch can tell GOS's and AOS's copies are the same
digest=$(tar -xzOf "$tarball" | shasum -a 256 | cut -c1-12)
echo "staging $revision ($digest) to $GOS_TARGET and AOS ($AOS)"
scp -q "$tarball" "$GOS_TARGET:/tmp/nodongle.tgz"
# shellcheck disable=SC2087
ssh "$GOS_TARGET" bash -s << EOF
set -e
install_here() {
    sudo -n mkdir -p $STAGE && sudo -n tar -C $STAGE -xzf /tmp/nodongle.tgz --no-same-owner
    echo "$revision $digest" | sudo -n tee $STAGE/STAGED > /dev/null
}
install_here
scp -q -o BatchMode=yes /tmp/nodongle.tgz user@$AOS:/tmp/nodongle.tgz
ssh -o BatchMode=yes user@$AOS "printf '%s\n' $(printf '%q' "$PW") | sudo -S -p '' bash -c 'mkdir -p $STAGE && tar -C $STAGE -xzf /tmp/nodongle.tgz --no-same-owner && echo \"$revision $digest\" > $STAGE/STAGED && rm -f /tmp/nodongle.tgz'"
rm -f /tmp/nodongle.tgz
echo "GOS: \$(cat $STAGE/STAGED); AOS: \$(ssh -o BatchMode=yes user@$AOS cat $STAGE/STAGED)"
EOF
