#!/usr/bin/env python3
"""nodongle-ble (AOS, any user): the dimensional Bluetooth handshake on AOS's hci0 for the no-dongle phone link.

The same service, characteristics and advertisement as DimOS Desktop's own (dimos-desktop docs/bluetooth_handshake.md),
but on AOS's adapter, since GOS has no Bluetooth without the dongle:
  - Wi-Fi Direct: the AOS group from /run/nodongle/group.json (nodongle-group), host = GOS's 192.168.49.1, which the
    phone reaches through AOS.
  - device: GOS's Desktop's own answer (GET /gateways/desktop/info/device, cut to the handshake fields (tls too, the phone pins it)), which
    GOS's nodongle-gos pushes to /run/nodongle/gos/device.json: the phone sees the same machine_id as with the dongle,
    so it keeps its saved password.
Nothing is advertised until the device file is there. Python 3.8 + dbus-python + GLib (Ubuntu 20.04's), no installs.

  nodongle-ble.py            serve (nodongle-ble.service)
  nodongle-ble.py --print    print the two characteristics and the manufacturer data, register nothing
"""
import hashlib
import json
import os
import sys
import time

CONF = os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", "nodongle.conf")
SERVICE_UUID = "d5ba0d28-37aa-48e4-8f99-234b761afb38"
WIFI_DIRECT_UUID = "01dfaaa8-d840-4734-bf81-74aaac3360c6"
DEVICE_UUID = "0e54d7e2-eb7d-4510-b0d2-e0c08eb3ebcd"
# the Bluetooth SIG's id for testing / internal use, as Desktop
COMPANY_ID = 0xFFFF
KIND_CODES = {"dog": 1, "wheeled": 2, "humanoid": 3, "drone": 4, "arm": 5, "laptop": 6}
# Desktop's interval (Apple's accessory guideline), BlueZ 5.56+ (AOS has 5.78)
INTERVAL_MS = (100, 152)
# a group file not rewritten for this long is from a host that died
STALE_SECONDS = 30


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
RUN_DIR = CONFIG.get("RUN_DIR", "/run/nodongle")
GROUP_FILE = os.path.join(RUN_DIR, "group.json")
DEVICE_FILE = os.path.join(RUN_DIR, "gos", "device.json")
ADAPTER = os.environ.get("NODONGLE_ADAPTER", "hci0")


def read_json(path):
    try:
        with open(path) as file:
            return json.load(file)
    except (OSError, ValueError):
        return None


def wifi_direct():
    group = read_json(GROUP_FILE)
    if not group or not group.get("ssid"):
        return {"v": 1, "available": False, "reason": "the AOS Wi-Fi Direct group isn't up (journalctl -u nodongle-group)"}
    if time.time() * 1000 - group.get("updated_ms", 0) > STALE_SECONDS * 1000:
        return {"v": 1, "available": False, "reason": "the AOS Wi-Fi Direct group stopped answering (journalctl -u nodongle-group)"}
    return {
        "v": 1,
        "available": True,
        "ssid": group["ssid"],
        "passphrase": group["passphrase"],
        "freq": group["freq"],
        "host": group["ip"],
        "port": int(group.get("port", CONFIG.get("DESKTOP_PORT", 5555))),
    }


def device():
    """GOS's Desktop's device fields only (its HTTP answer also carries the phone link's credentials)."""
    found = read_json(DEVICE_FILE)
    if not found or not found.get("machine_id"):
        return None
    return {key: found[key] for key in ("v", "kind", "name", "machine_id", "desktop_version", "tls") if key in found}


def manufacturer_data(info, can_host):
    """6 bytes: format version 1 + can-host bit, SHA-256(machine_id)[:4], kind code (bluetooth_handshake.md)."""
    kind = info.get("kind")
    code = 0 if not kind else KIND_CODES.get(kind, 255)
    digest = hashlib.sha256(info["machine_id"].encode()).digest()[:4]
    return bytes([(1 << 4) | (1 if can_host else 0)]) + digest + bytes([code])


def encode(value):
    return json.dumps(value, separators=(",", ":")).encode()


def print_and_exit():
    info = device()
    wifi = wifi_direct()
    shown = dict(wifi, passphrase="********") if "passphrase" in wifi else wifi
    print("wifi-direct:", json.dumps(shown))
    print("device:", json.dumps(info) if info else f"(none yet: {DEVICE_FILE} isn't there; GOS's nodongle-gos writes it)")
    if info:
        print("manufacturer data (0xFFFF):", manufacturer_data(info, wifi["available"]).hex(" "))
        print("name:", info.get("name") or "")
    sys.exit(0)


if "--print" in sys.argv:
    print_and_exit()

import dbus  # noqa: E402
import dbus.mainloop.glib  # noqa: E402
import dbus.service  # noqa: E402
from gi.repository import GLib  # noqa: E402

BLUEZ = "org.bluez"
PROPERTIES = "org.freedesktop.DBus.Properties"
APP_PATH = "/com/dimensional/nodongle"
SERVICE_PATH = APP_PATH + "/service0"
ADVERT_PATH = APP_PATH + "/advertisement0"


def log(*parts):
    print("nodongle-ble:", *parts, flush=True)


class Characteristic(dbus.service.Object):
    def __init__(self, bus, path, uuid, value):
        super().__init__(bus, path)
        self.path, self.uuid, self.value = path, uuid, value

    def properties(self):
        return {
            "org.bluez.GattCharacteristic1": {
                "UUID": self.uuid,
                "Service": dbus.ObjectPath(SERVICE_PATH),
                "Flags": dbus.Array(["read"], signature="s"),
            }
        }

    @dbus.service.method(PROPERTIES, in_signature="s", out_signature="a{sv}")
    def GetAll(self, interface):
        return self.properties()[interface]

    @dbus.service.method("org.bluez.GattCharacteristic1", in_signature="a{sv}", out_signature="ay")
    def ReadValue(self, options):
        # a phone whose MTU is smaller than the value reads it in pieces
        offset = int(options.get("offset", 0))
        return dbus.Array(self.value()[offset:], signature="y")


class Service(dbus.service.Object):
    def __init__(self, bus):
        super().__init__(bus, SERVICE_PATH)
        self.characteristics = [
            Characteristic(bus, SERVICE_PATH + "/char0", WIFI_DIRECT_UUID, lambda: encode(wifi_direct())),
            Characteristic(bus, SERVICE_PATH + "/char1", DEVICE_UUID, lambda: encode(device() or {})),
        ]

    def properties(self):
        return {"org.bluez.GattService1": {"UUID": SERVICE_UUID, "Primary": True}}

    @dbus.service.method(PROPERTIES, in_signature="s", out_signature="a{sv}")
    def GetAll(self, interface):
        return self.properties()[interface]


class Application(dbus.service.Object):
    def __init__(self, bus):
        super().__init__(bus, APP_PATH)
        self.service = Service(bus)

    @dbus.service.method("org.freedesktop.DBus.ObjectManager", out_signature="a{oa{sa{sv}}}")
    def GetManagedObjects(self):
        objects = {dbus.ObjectPath(SERVICE_PATH): self.service.properties()}
        for characteristic in self.service.characteristics:
            objects[dbus.ObjectPath(characteristic.path)] = characteristic.properties()
        return objects


class Advertisement(dbus.service.Object):
    def __init__(self, bus):
        super().__init__(bus, ADVERT_PATH)
        self.name = ""
        self.data = b""

    @dbus.service.method(PROPERTIES, in_signature="s", out_signature="a{sv}")
    def GetAll(self, interface):
        return {
            "Type": "peripheral",
            "ServiceUUIDs": dbus.Array([SERVICE_UUID], signature="s"),
            "ManufacturerData": dbus.Dictionary(
                {dbus.UInt16(COMPANY_ID): dbus.Array(self.data, signature="y")}, signature="qv"
            ),
            "LocalName": self.name,
            "MinInterval": dbus.UInt32(INTERVAL_MS[0]),
            "MaxInterval": dbus.UInt32(INTERVAL_MS[1]),
        }

    @dbus.service.method("org.bluez.LEAdvertisement1")
    def Release(self):
        log("BlueZ released the advertisement")
        STATE["advertised"] = None


STATE = {"gatt": False, "advertised": None, "said": None, "advert_pending": False}


def say(text):
    if STATE["said"] != text:
        log(text)
        STATE["said"] = text


def refresh(bus, app, advert):
    """Every few seconds: register with BlueZ (again, after a bluetoothd restart), and the advertisement anew when its
    data changes (the group came or went, another machine_id)."""
    adapter_path = "/org/bluez/" + ADAPTER
    try:
        powered = bus.get_object(BLUEZ, adapter_path).Get("org.bluez.Adapter1", "Powered", dbus_interface=PROPERTIES)
    except dbus.DBusException as error:
        STATE["gatt"], STATE["advertised"] = False, None
        say(f"no adapter {ADAPTER} in BlueZ ({error.get_dbus_name()}); waiting")
        return True
    if not powered:
        STATE["gatt"], STATE["advertised"] = False, None
        say(f"{ADAPTER} is off; waiting (this never turns Bluetooth on)")
        return True
    adapter = bus.get_object(BLUEZ, adapter_path)
    info = device()
    if not info:
        say(f"no device info yet ({DEVICE_FILE}: GOS's nodongle-gos writes it); not advertising")
        return True
    # Both calls are async: BlueZ calls back into this process (GetManagedObjects, GetAll) before it answers, so a
    # blocking call would deadlock the main loop until D-Bus times out
    if STATE["gatt"] is False:
        STATE["gatt"] = "pending"

        def gatt_ok():
            STATE["gatt"] = True
            log("GATT service registered")

        def gatt_failed(error):
            # AlreadyExists: an earlier registration of ours went through after all
            STATE["gatt"] = error.get_dbus_name() == "org.bluez.Error.AlreadyExists"
            say(f"BlueZ refused the GATT service: {error.get_dbus_name()}: {error.get_dbus_message()}")

        dbus.Interface(adapter, "org.bluez.GattManager1").RegisterApplication(
            APP_PATH, {}, reply_handler=gatt_ok, error_handler=gatt_failed)
    wanted = (info.get("name") or "", manufacturer_data(info, wifi_direct()["available"]))
    if STATE["advertised"] != wanted and not STATE.get("advert_pending"):
        manager = dbus.Interface(adapter, "org.bluez.LEAdvertisingManager1")
        if STATE["advertised"] is not None:
            try:
                manager.UnregisterAdvertisement(ADVERT_PATH)
            except dbus.DBusException:
                pass
        advert.name, advert.data = wanted
        STATE["advert_pending"] = True

        def advert_ok():
            STATE["advert_pending"], STATE["advertised"] = False, wanted
            say(f"advertising {wanted[0]!r} on {ADAPTER}, manufacturer data {wanted[1].hex(' ')}")

        def advert_failed(error):
            STATE["advert_pending"] = False
            if error.get_dbus_name() == "org.bluez.Error.AlreadyExists":
                # ours from an earlier call: drop it so the next pass registers the current data
                try:
                    manager.UnregisterAdvertisement(ADVERT_PATH)
                except dbus.DBusException:
                    pass
            say(f"BlueZ refused the advertisement: {error.get_dbus_name()}: {error.get_dbus_message()}; trying again")

        manager.RegisterAdvertisement(ADVERT_PATH, {}, reply_handler=advert_ok, error_handler=advert_failed)
    return True


def main():
    dbus.mainloop.glib.DBusGMainLoop(set_as_default=True)
    bus = dbus.SystemBus()
    app = Application(bus)
    advert = Advertisement(bus)

    def bluez_owner(_name, _old, new):
        # bluetoothd restarted: everything registered is gone
        if new:
            STATE["gatt"], STATE["advertised"], STATE["advert_pending"] = False, None, False

    bus.add_signal_receiver(bluez_owner, "NameOwnerChanged", "org.freedesktop.DBus", arg0=BLUEZ)
    refresh(bus, app, advert)
    GLib.timeout_add_seconds(3, refresh, bus, app, advert)
    GLib.MainLoop().run()


if __name__ == "__main__":
    main()
