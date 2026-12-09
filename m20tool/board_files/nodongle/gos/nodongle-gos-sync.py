#!/usr/bin/env python3
"""nodongle-gos-sync (GOS, root; nodongle-gos.service): keeps GOS's Desktop and AOS's advertiser in step.

Every few seconds:
  - AOS's /run/nodongle/group.json (over ssh, as user) -> /run/dimos-wifi-direct.json for Desktop: the AOS group's ssid,
    passphrase and frequency, ip 192.168.49.1, interface nodongle0. Desktop then keeps its phone link on 192.168.49.1:7450
    and its QR code / Settings show the AOS group. Removed when AOS says its group is down.
  - Desktop's GET /gateways/desktop/info/device (loopback; cut to the handshake fields (tls too, the phone pins it), never the phone link's
    credentials) -> AOS's /run/nodongle/gos/device.json for nodongle-ble.

  nodongle-gos-sync.py                  the loop
  nodongle-gos-sync.py --once [--dry-run]   one pass; --dry-run prints what it would write and writes nothing
"""
import json
import os
import subprocess
import sys
import time
import urllib.request

CONF = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "nodongle.conf")
DESKTOP_STATE = "/run/dimos-wifi-direct.json"
DRY = "--dry-run" in sys.argv


def conf():
    values = {}
    with open(CONF) as file:
        for line in file:
            line = line.split("#", 1)[0].strip()
            if "=" in line:
                key, value = line.split("=", 1)
                values[key.strip()] = value.strip().strip('"')
    return values


CONFIG = conf()
AOS = CONFIG["AOS"]
RUN_DIR = CONFIG["RUN_DIR"]
SSH = ["runuser", "-u", "user", "--", "ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=5", "-o", "LogLevel=ERROR",
       f"user@{AOS}"]
if os.geteuid() != 0:
    SSH = SSH[4:]


def log(*parts):
    print("nodongle-gos-sync:", *parts, flush=True)


def aos_group():
    """(reached AOS, its group or None)"""
    try:
        out = subprocess.run(SSH + [f"cat {RUN_DIR}/group.json 2>/dev/null || echo none"], capture_output=True,
                             timeout=15, text=True)
    except subprocess.TimeoutExpired:
        return False, None
    if out.returncode != 0:
        return False, None
    try:
        return True, json.loads(out.stdout)
    except ValueError:
        return True, None


def desktop_state(group):
    return {
        "ssid": group["ssid"],
        "passphrase": group["passphrase"],
        "freq": group["freq"],
        "ip": CONFIG["GOS_GROUP_IP"],
        "interface": CONFIG["GOS_GROUP_DEV"],
        # nodongle-gos down removes only a file that says this
        "written_by": "nodongle",
    }


def read_json(path):
    try:
        with open(path) as file:
            return json.load(file)
    except (OSError, ValueError):
        return None


def write_desktop_state(state):
    """Readable by Desktop's user only (it holds the passphrase), replaced in one rename (Desktop watches /run)."""
    if DRY:
        log(f"WOULD write {DESKTOP_STATE}:", json.dumps(dict(state, passphrase="********")))
        return
    owner = os.stat("/home/user")
    temporary = DESKTOP_STATE + ".nodongle.tmp"
    with open(os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as file:
        json.dump(state, file, indent=4)
    os.chown(temporary, owner.st_uid, owner.st_gid)
    os.rename(temporary, DESKTOP_STATE)
    log(f"{DESKTOP_STATE}: {state['ssid']} on {state['freq']} MHz, ip {state['ip']}")


def remove_desktop_state(why):
    current = read_json(DESKTOP_STATE)
    if current and current.get("written_by") == "nodongle":
        if DRY:
            log(f"WOULD remove {DESKTOP_STATE} ({why})")
            return
        os.remove(DESKTOP_STATE)
        log(f"removed {DESKTOP_STATE} ({why})")


def desktop_device():
    port = CONFIG.get("DESKTOP_PORT", "5555")
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/gateways/desktop/info/device", timeout=5) as answer:
            found = json.load(answer)
    except (OSError, ValueError):
        return None
    if not found.get("machine_id"):
        return None
    return {key: found[key] for key in ("v", "kind", "name", "machine_id", "desktop_version", "tls") if key in found}


def push_device(info):
    text = json.dumps(info)
    if DRY:
        log(f"WOULD write AOS {RUN_DIR}/gos/device.json:", text)
        return True
    target = f"{RUN_DIR}/gos/device.json"
    out = subprocess.run(SSH + [f"cat > {target}.tmp && mv -f {target}.tmp {target}"], input=text, text=True,
                         capture_output=True, timeout=15)
    return out.returncode == 0


def one_pass(memory):
    reached, group = aos_group()
    if reached and group:
        state = desktop_state(group)
        if read_json(DESKTOP_STATE) != state:
            write_desktop_state(state)
    elif reached:
        remove_desktop_state("AOS's group is down")
    elif memory.get("reached", True):
        log(f"can't reach AOS ({AOS}); leaving {DESKTOP_STATE} as it is")
    memory["reached"] = reached
    info = desktop_device()
    # again every ~30 s too: AOS's /run is new after its group service restarts
    if info and reached and (info != memory.get("device") or time.time() - memory.get("pushed", 0) > 30):
        if push_device(info):
            if info != memory.get("device") and not DRY:
                log(f"device info to AOS: {info.get('name')} ({info.get('machine_id')})")
            memory["device"], memory["pushed"] = info, time.time()
    elif not info and memory.get("device", 1) is not None:
        log("Desktop doesn't answer /gateways/desktop/info/device on loopback yet")
        memory["device"] = None


def main():
    memory = {}
    if "--once" in sys.argv or DRY:
        one_pass(memory)
        return
    while True:
        try:
            one_pass(memory)
        except Exception as error:  # one bad pass must not end the loop
            log("pass failed:", error)
        time.sleep(3)


if __name__ == "__main__":
    main()
