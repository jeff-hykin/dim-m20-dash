// m20tool update against a fake dog (three boards' packages, files and units, a basic_server state, AOS rebooting
// at the end of its install), and AOS's install.sh patch run for real in a sandbox where sudo, dpkg and reboot only
// log. Nothing here reaches a robot or the cloud.
import { assert, assertEquals, assertRejects, assertStringIncludes, assertThrows } from "@std/assert"
import { VENDOR_UNITS } from "./modes.ts"
import type { BoardName } from "./modes.ts"
import {
    applyAll,
    applyStep,
    changes,
    DOG_NOTE,
    fileUrl,
    healthFrom,
    inspectCommand,
    KEY_FILE,
    noteUrl,
    parseInspection,
    patchAosScript,
    pickRelease,
    type ReleaseNote,
    type RobotHealth,
    rollback,
    scriptActions,
    setKey,
    signedUrl,
    stageDir,
    type UpdateIo,
} from "./vendor_update.ts"

Deno.test("signed URLs match the app's: HMAC-SHA1 of url?e=<now+300>, urlsafe base64 without padding", async () => {
    const url = await signedUrl(noteUrl("M20", "PRO"), { accessKey: "AK", secretKey: "test-secret-key" }, 1_000_000)
    // printf '%s' '<url>?e=1000300' | openssl dgst -sha1 -hmac test-secret-key -binary | base64 | tr '+/' '-_' | tr -d =
    assertEquals(
        url,
        "http://installrun.deeprobotics.cn/M20/PRO/release_note.json?e=1000300&token=AK:FPreIOLV_ftgWUra8lHM_r099bs",
    )
    assertEquals(
        fileUrl(release(), "AOS", "CA9B_103.debs"),
        "http://installrun.deeprobotics.cn/M20/PRO/1.2.0.1/AOS/CA9B_103.debs",
    )
})

// ------------------------------------------------------------------------------------------------ AOS's install.sh

/** AOS's install.sh as the vendor ships it, cut down to its shape (1.1.7 and 1.2.0.1 have the same) */
const AOS_SCRIPT = (logFile: string) =>
    `#!/bin/bash
sudo dpkg -P libfastdds-u20-arm64
sudo dpkg -i libfastdds-u20—2.14.6_arm64.deb
JSON_FILE="/var/opt/robot/release_note.json"
LOG_FILE="${logFile}"
log() {
  echo "[\`date '+%Y-%m-%d %H:%M:%S'\`] $1"
}
setup_passwordless_login() {
    local target_ip="$1"
    sshpass -p "$target_pass" ssh-copy-id "user@$target_ip"
}
install_deb_from_json() {
  local host_name="$1"
  sshpass -p "'" ssh -tt "user@$2" "cd /var/opt/robot && echo \\"'\\" | sudo -S bash $deb_file"
}
check_ping() {
    ping -c 1 -W 1 "$1" &> /dev/null
}
check_ping "$ip_104" && ping_104=1 || ping_104=0
check_ping "$ip_106" && ping_106=1 || ping_106=0
if [[ "$ping_104" -eq 1 && "$ping_106" -eq 1 ]]; then
    setup_passwordless_login "10.21.31.106"
    install_deb_from_json "NOS" "$ip_106"
    install_deb_from_json "GOS" "$ip_104"
elif [[ "$ping_105" -eq 1 && "$ping_106" -eq 1 ]]; then
    install_deb_from_json "NOS" "$ip_105"
    install_deb_from_json "GOS" "$ip_106"
else
    log "没有满足条件的主机组合，停止安装。" | tee -a "$LOG_FILE"
    exit 1
fi
sudo dpkg -i *.deb 2>&1 | tee -a "$LOG_FILE"
sleep 60
sudo sed -i -E -e 's/"DEB_UPGRADE_STATUS"[[:space:]]*:[[:space:]]*0/"DEB_UPGRADE_STATUS": 1/g' \\
               "$JSON_FILE" || {
  exit 1
}
sudo tee /opt/robot/scripts/firmware_upgrade.sh > /dev/null <<'EOF'
#!/bin/bash
sudo sed -i -E \\
    -e 's/"FIRMWARE_UPGRADE_STATUS"[[:space:]]*:[[:space:]]*0/"FIRMWARE_UPGRADE_STATUS": 1/g' \\
    "$JSON_FILE"
EOF
sudo systemctl enable firmware_upgrade.service
sudo rm CA9B_*.debs
sudo reboot
`

Deno.test("AOS's install.sh: the NOS/GOS part goes, a package check comes before the status; other shapes refused", () => {
    const patched = patchAosScript(AOS_SCRIPT("/tmp/ota.log"))
    assert(!/^\s*install_deb_from_json "/m.test(patched), "nothing reaches NOS or GOS")
    assert(!/^\s*setup_passwordless_login "/m.test(patched), "no key copied to NOS or GOS")
    assert(!patched.includes('check_ping "$ip_104"'))
    assert(patched.indexOf("m20tool_expected") < patched.indexOf(`sudo sed -i -E -e 's/"DEB_UPGRADE_STATUS"`))
    assert(patched.includes("sudo reboot"), "the vendor's reboot stays (it starts the motor firmware flash)")
    assertThrows(() => patchAosScript("#!/bin/bash\nsudo dpkg -i *.deb\nsudo reboot\n"), Error, "NOS/GOS section")
    assertThrows(
        () => patchAosScript(AOS_SCRIPT("/tmp/x").replace(/^sudo sed -i -E -e 's\/"DEB.*$/m, "")),
        Error,
        "DEB_UPGRADE_STATUS in 0 places",
    )
    const actions = scriptActions(patched)
    assert(actions.some((a) => a.includes("libfastdds-u20-arm64")))
    assert(actions.some((a) => a.includes("firmware_upgrade.service")))
    assert(actions.some((a) => a.includes("REBOOTS")))
})

/** Runs the patched script in a sandbox: sudo only logs what it'd run, dpkg-query answers from `installed`. */
async function runPatched(installed: string): Promise<{ code: number; sudo: string; log: string }> {
    const dir = await Deno.makeTempDir({ prefix: "m20tool-aos-script-" })
    try {
        await Deno.mkdir(`${dir}/bin`)
        const tool = async (name: string, body: string) => {
            await Deno.writeTextFile(`${dir}/bin/${name}`, `#!/bin/sh\n${body}\n`, { mode: 0o755 })
        }
        await tool("sudo", `echo "$*" >> ${dir}/sudo.log`)
        await tool("sleep", "true")
        // dpkg-query -W -f='${db:Status-Status} ${Version}' <package>: from the installed list
        await tool("dpkg-query", `for last; do :; done; grep "^$last " ${dir}/installed | cut -d' ' -f2- | tr -d '\\n'`)
        await Deno.writeTextFile(`${dir}/installed`, installed)
        await Deno.writeTextFile(`${dir}/m20tool_expected`, "rl_deploy|1.5.55\nbasic_server|1.2.75\n")
        await Deno.writeTextFile(`${dir}/install.sh`, patchAosScript(AOS_SCRIPT(`${dir}/ota.log`)))
        const result = await new Deno.Command("bash", {
            args: ["install.sh", "CA9B_103.debs"],
            cwd: dir,
            env: { PATH: `${dir}/bin:/usr/bin:/bin` },
            stdout: "piped",
            stderr: "piped",
        }).output()
        const read = (path: string) => Deno.readTextFile(path).catch(() => "")
        return { code: result.code, sudo: await read(`${dir}/sudo.log`), log: await read(`${dir}/ota.log`) }
    } finally {
        await Deno.remove(dir, { recursive: true })
    }
}

Deno.test("AOS's patched install.sh stops before the status, the firmware service and the reboot on a missing package", async () => {
    const short = await runPatched("rl_deploy installed 1.5.55\nbasic_server installed 1.2.43\n")
    assertEquals(short.code, 1)
    assertStringIncludes(short.log, "basic_server is not installed at 1.2.75")
    assertStringIncludes(short.sudo, "dpkg -i")
    assert(!short.sudo.includes("DEB_UPGRADE_STATUS"), "no upgrade status set")
    assert(!short.sudo.includes("systemctl enable firmware_upgrade.service"), "no firmware service")
    assert(!short.sudo.includes("reboot"), "no reboot")
    const complete = await runPatched("rl_deploy installed 1.5.55\nbasic_server installed 1.2.75\n")
    assertStringIncludes(complete.sudo, "DEB_UPGRADE_STATUS")
    assertStringIncludes(complete.sudo, "systemctl enable firmware_upgrade.service")
    assert(complete.sudo.trimEnd().endsWith("reboot"), "the reboot is still last")
    assert(!complete.sudo.includes("ssh"), "nothing reaches NOS or GOS")
})

Deno.test("an installer's packages and install.sh are read from makeself --noexec and dpkg-deb, as user", () => {
    const command = inspectCommand(`${stageDir("1.2.0.1")}/CA9B_103.debs`)
    assertStringIncludes(command, "--noexec")
    assertStringIncludes(command, "dpkg-deb -f")
    assert(!command.includes("sudo"))
    const parsed = parseInspection(
        "pkg|bsp|1.2.1|./boot/Image-5.10.198 ./etc/sysctl.d/99-ca9b-gmac-udp.conf \npkg|jq|1.6-1ubuntu0.20.04.1|\n--- install.sh\n#!/bin/bash\nsudo reboot",
    )
    assertEquals(parsed.packages, [
        { name: "bsp", version: "1.2.1", files: ["./boot/Image-5.10.198", "./etc/sysctl.d/99-ca9b-gmac-udp.conf"] },
        { name: "jq", version: "1.6-1ubuntu0.20.04.1", files: [] },
    ])
    assertEquals(parsed.script, "#!/bin/bash\nsudo reboot")
})

Deno.test("the robot's health: hard e-stop, both packs (an empty bay left out)", () => {
    const health = healthFrom(
        { MotionState: 4, Charge: 0, HES: 1 },
        { BatteryStatus: { BatteryLevelLeft: 80, VoltageLeft: 50.1, BatteryLevelRight: 0, VoltageRight: 0 } },
    )
    assertEquals(health, { motion: 4, charge: 0, estop: true, batteries: [80] })
})

// ------------------------------------------------------------------------------------------------------ a fake dog

const OLD: Record<BoardName, Record<string, string>> = {
    AOS: { rl_deploy: "1.5.8", basic_server: "1.2.43", "ecan-master": "2.2.0" },
    NOS: { localization: "3.3.1", planner: "2.0.9" },
    GOS: { drddslib: "1.1.4", bsp: "1.0.9" },
}
const NEW: Record<BoardName, Record<string, string>> = {
    AOS: { rl_deploy: "1.5.55", basic_server: "1.2.75", "ecan-master": "2.2.9" },
    NOS: { localization: "3.5.15.1", planner: "3.0.22", "ros-foxy-grid-map-core": "1.6.4" },
    GOS: { drddslib: "1.2.11", bsp: "1.2.1" },
}
const DEB: Record<BoardName, string> = { AOS: "CA9B_103.debs", NOS: "CA9B_106.debs", GOS: "CA9B_104.debs" }

function release(version = "1.2.0.1", packages = NEW): ReleaseNote {
    return {
        PRODUCT_NAME: "M20",
        DEVICE_TYPE: "PRO",
        VERSION: version,
        DEBS: (["AOS", "NOS", "GOS"] as BoardName[]).map((host) => ({
            host,
            deb: version === "1.2.0.1" ? DEB[host] : DEB[host].replace(".debs", "_2511111512.debs"),
            version: "v",
            md5: `${{ AOS: 1, NOS: 2, GOS: 3 }[host]}${version.replaceAll(".", "")}`.padEnd(32, "0"),
            ...(host === "AOS" ? { autoInstall: true } : {}),
        })),
        ECAN: version === "1.2.0.1" ? "V2.0.15" : "V2.0.8",
        APP: { deb: "CA9B_V1.5.26.apk", version: "1.5.26", forceUpgrade: true },
        README: { en: `### notes for ${version}\n* ${Object.keys(packages.AOS).join(", ")}` },
        DEB_UPGRADE_STATUS: 0,
        FIRMWARE_UPGRADE_STATUS: 0,
    }
}

type Fake = {
    packages: Record<BoardName, Map<string, string>>
    /** each release's packages, by its version */
    releases: Map<string, { note: ReleaseNote; packages: Record<BoardName, Record<string, string>> }>
    files: Record<BoardName, Set<string>>
    dogNote: ReleaseNote
    key: string
    mode: "vendor" | "rust"
    robot: RobotHealth | null
    bootId: number
    units: Map<string, string>
    /** installs that leave this package out */
    failPackage?: string
    answers: string[]
    log: string[]
    out: string[]
    asked: string[]
}

function fakeDog(changes: (fake: Fake) => void = () => {}): Fake {
    const old = release("1.1.7", OLD)
    const fake: Fake = {
        packages: {
            AOS: new Map(Object.entries(OLD.AOS)),
            NOS: new Map(Object.entries(OLD.NOS)),
            GOS: new Map(Object.entries(OLD.GOS)),
        },
        releases: new Map([["1.2.0.1", { note: release(), packages: NEW }]]),
        files: {
            AOS: new Set([
                ...old.DEBS.map((d) => `/var/opt/robot/${d.deb}`),
                ...release().DEBS.map((d) => `${stageDir("1.2.0.1")}/${d.deb}`),
                `${stageDir("1.2.0.1")}/release_note.json`,
            ]),
            NOS: new Set(),
            GOS: new Set(),
        },
        dogNote: { ...old, DEB_UPGRADE_STATUS: 1, FIRMWARE_UPGRADE_STATUS: 1 },
        key: "",
        mode: "vendor",
        robot: { motion: 4, charge: 0, estop: true, batteries: [80, 76] },
        bootId: 1,
        units: new Map(),
        answers: ["NOS", "GOS", "AOS", "ECAN"],
        log: [],
        out: [],
        asked: [],
    }
    changes(fake)
    return fake
}

const md5Of = (fake: Fake, path: string) => {
    for (const { note } of [...fake.releases.values(), { note: release("1.1.7", OLD) }]) {
        const deb = note.DEBS.find((d) => path.endsWith(`/${d.deb}`))
        if (deb) {
            return deb.md5
        }
    }
    return "f".repeat(32)
}

function fakeIo(fake: Fake): UpdateIo {
    const ok = (stdout = "", code = 0) => Promise.resolve({ code, stdout, stderr: "" })
    const releaseOf = (path: string) =>
        [...fake.releases.values()].find(({ note }) => note.DEBS.some((d) => path.includes(d.deb)))!
    return {
        run: (board, command, options = {}) => {
            const files = fake.files[board]
            if (command === `cat ${DOG_NOTE}`) {
                return ok(JSON.stringify(fake.dogNote))
            }
            if (command.startsWith(`cat ${KEY_FILE}`)) {
                return ok(fake.key)
            }
            if (command.startsWith("ls -d ")) {
                return ok(
                    [...fake.releases.keys(), "1.1.7"].filter((v) => files.has(`${stageDir(v)}/release_note.json`))
                        .map((v) => stageDir(v)).join("\n"),
                )
            }
            const noteRead = command.match(/^cat (\S+)\/release_note\.json 2>\/dev\/null \|\| cat/)
            if (noteRead) {
                const version = noteRead[1].slice(stageDir("").length)
                const known = fake.releases.get(version)?.note ??
                    (version === "1.1.7" && files.has(`${stageDir(version)}/release_note.json`)
                        ? release("1.1.7", OLD)
                        : null)
                return known ? ok(JSON.stringify(known)) : ok("", 1)
            }
            if (command.startsWith("md5sum ")) {
                const paths = command.replace(/ 2>\/dev\/null.*$/, "").split(" ").slice(1)
                return ok(paths.filter((p) => files.has(p)).map((p) => `${md5Of(fake, p)}  ${p}`).join("\n"))
            }
            if (command.includes("--noexec") && command.includes("dpkg-deb")) {
                const { packages } = releaseOf(command)
                const which = (["AOS", "NOS", "GOS"] as BoardName[]).find((b) =>
                    command.includes(DEB[b].replace(".debs", ""))
                )!
                const lines = Object.entries(packages[which]).map(([name, version]) =>
                    `pkg|${name}|${version}|${name === "bsp" ? "./boot/Image-5.10.198" : ""}`
                )
                return ok(
                    [...lines, "--- install.sh", which === "AOS" ? AOS_SCRIPT("/x") : "sudo dpkg -i *.deb"].join("\n"),
                )
            }
            if (command.startsWith("dpkg-query -W")) {
                return ok([...fake.packages[board]].map(([name, version]) => `ii |${name}|${version}`).join("\n"))
            }
            if (command.startsWith("dpkg -V")) {
                return ok(board === "GOS" ? "??5??????   /boot/rk3588-ysc-linux-ca9b-customer_old_v2_0.dtb" : "")
            }
            if (command.startsWith("for u in ")) {
                const names = command.slice("for u in ".length, command.indexOf(";")).split(" ")
                const [enabled, active] = fake.mode === "vendor" ? ["enabled", "active"] : ["masked", "inactive"]
                return ok(
                    names.map((n) =>
                        VENDOR_UNITS.some((u) => u.board === board && u.unit === n)
                            ? `unit|${n}|${enabled}|${active}`
                            : ""
                    ).join("\n"),
                )
            }
            if (command.startsWith("systemctl is-active m20-run.service")) {
                return ok(fake.mode === "rust" ? "active" : "inactive")
            }
            if (command.startsWith("df -Pm")) {
                return ok("overlayroot 18365 2925 15425 16% /")
            }
            if (command.startsWith("stat -c %s")) {
                return ok("140534868")
            }
            if (command === "cat /proc/sys/kernel/random/boot_id") {
                return ok(`boot-${fake.bootId}`)
            }
            if (command.startsWith("ls /opt/robot/share/ecan_master/bin/")) {
                return ok("ecan_V2.0.8_9bfef3746bb1bb1a.bin")
            }
            if (command.startsWith("awk ")) {
                return ok("")
            }
            if (command.startsWith("systemctl show -p ActiveState -p SubState m20tool-ota-")) {
                return ok(
                    `ActiveState=${fake.units.get(board) ?? "inactive"}\nSubState=${
                        fake.units.get(board) === "active" ? "exited" : "dead"
                    }`,
                )
            }
            if (command.startsWith("systemctl show -p ActiveState -p InvocationID firmware_upgrade")) {
                return ok(
                    `ActiveState=active\nInvocationID=${fake.dogNote.FIRMWARE_UPGRADE_STATUS === 1 ? "after" : "x"}`,
                )
            }
            if (command.startsWith("test -f ")) {
                return ok("", files.has(command.slice("test -f ".length)) ? 0 : 1)
            }
            fake.log.push(`${board}${options.root ? "#" : "$"} ${command}`)
            if (command.startsWith(`cat > ${DOG_NOTE}.new`)) {
                fake.dogNote = JSON.parse(options.input!)
            }
            const placed = command.match(/^cp (\S+) (\S+)$/)
            if (placed) {
                files.add(placed[2])
            }
            const saved = command.match(/cat > (\S+)\/release_note\.json/)
            if (saved) {
                files.add(`${saved[1]}/release_note.json`)
            }
            if (command.startsWith("systemd-run")) {
                // the installer runs: every package of its release lands, except failPackage
                const { packages, note } = releaseOf(command)
                for (const [name, version] of Object.entries(packages[board])) {
                    if (name !== fake.failPackage) {
                        fake.packages[board].set(name, version)
                    }
                }
                const missing = Object.keys(packages[board]).includes(fake.failPackage ?? "")
                if (board === "AOS" && !missing) {
                    // the status, the firmware service, the reboot; on that boot the flash
                    fake.dogNote = { ...note, DEB_UPGRADE_STATUS: 1, FIRMWARE_UPGRADE_STATUS: 1 }
                    fake.bootId++
                } else {
                    fake.units.set(board, missing ? "failed" : "active")
                }
            }
            if (command.startsWith("systemctl restart --no-block firmware_upgrade")) {
                fake.dogNote = { ...fake.dogNote, FIRMWARE_UPGRADE_STATUS: 1 }
            }
            return ok()
        },
        copy: (from, to) => {
            fake.log.push(`copy ${from.board}:${from.path} -> ${to.board}:${to.path}`)
            fake.files[to.board].add(to.path.replace(/^\/tmp\/m20tool-ota-/, "/var/opt/robot/"))
            return ok()
        },
        download: () => Promise.reject(new Error("no cloud in tests")),
        size: () => Promise.resolve(null),
        robot: () => Promise.resolve(fake.robot),
        ask: (prompt) => {
            fake.asked.push(prompt)
            return Promise.resolve(fake.answers.shift() ?? null)
        },
        sleep: () => Promise.resolve(),
        tempDir: () => Deno.makeTempDir(),
        out: (line) => fake.out.push(line),
    }
}

/** the commands that changed something, as `BOARD# command` */
const changing = (fake: Fake) => fake.log.filter((l) => !l.startsWith("copy"))
const started = (fake: Fake) => fake.log.filter((l) => l.includes("systemd-run")).map((l) => l.slice(0, 3))

Deno.test("all: NOS, GOS, AOS, then the motor firmware, each confirmed and verified, the old release saved first", async () => {
    const fake = fakeDog()
    const io = fakeIo(fake)
    assertEquals(await applyAll(io, {}), 0)
    assertEquals(started(fake), ["NOS", "GOS", "AOS"])
    assertEquals(fake.asked.length, 3, "one confirmation per board (the flash follows AOS's reboot)")
    assertEquals(fake.dogNote.VERSION, "1.2.0.1")
    assertEquals(fake.dogNote.FIRMWARE_UPGRADE_STATUS, 1)
    for (const board of ["AOS", "NOS", "GOS"] as BoardName[]) {
        for (const [name, version] of Object.entries(NEW[board])) {
            assertEquals(fake.packages[board].get(name), version, `${board} ${name}`)
        }
    }
    // rollback material before anything was installed
    const save = fake.log.findIndex((l) => l.includes(`cat > ${stageDir("1.1.7")}/release_note.json`))
    assert(save >= 0 && save < fake.log.findIndex((l) => l.includes("systemd-run")))
    assert(fake.log.some((l) => l.includes(`cp -p /var/opt/robot/CA9B_106_2511111512.debs ${stageDir("1.1.7")}/`)))
    // NOS's installer goes onto NOS from AOS's staging, then into /var/opt/robot, as root
    assert(fake.log.includes(`copy AOS:${stageDir("1.2.0.1")}/CA9B_106.debs -> NOS:/tmp/m20tool-ota-CA9B_106.debs`))
    assert(fake.log.includes("NOS# mv /tmp/m20tool-ota-CA9B_106.debs /var/opt/robot/CA9B_106.debs"))
    // AOS: its patched install.sh, the release note written (statuses 0) just before it runs
    const note = fake.log.findIndex((l) => l.startsWith(`AOS# cat > ${DOG_NOTE}.new`))
    const aos = fake.log.findIndex((l) => l.startsWith("AOS# systemd-run"))
    assert(note >= 0 && note < aos)
    assertStringIncludes(fake.log[aos], `${stageDir("1.2.0.1")}/aos_install/install.sh CA9B_103.debs`)
    assert(fake.log.some((l) => l.startsWith(`AOS# cat > ${stageDir("1.2.0.1")}/aos_install/install.sh`)))
    // a rerun has nothing to do
    const again = fakeIo(fake)
    fake.log.length = 0
    assertEquals(await applyAll(again, {}), 0)
    assertEquals(started(fake), [])
})

Deno.test("all: a board whose packages didn't all land stops everything after it", async () => {
    const fake = fakeDog((f) => (f.failPackage = "planner"))
    assertEquals(await applyAll(fakeIo(fake), {}), 1)
    assertEquals(started(fake), ["NOS"])
    assert(fake.out.some((l) => l.includes("NOS: FAILED, 1 package(s)")))
    assert(fake.out.some((l) => l.includes("stopped at NOS")))
    assertEquals(fake.dogNote.VERSION, "1.1.7", "AOS's release note untouched")
})

Deno.test("all: an AOS install that stops at m20tool's check leaves the note at status 0 and stops", async () => {
    const fake = fakeDog((f) => (f.failPackage = "rl_deploy"))
    assertEquals(await applyAll(fakeIo(fake), {}), 1)
    assertEquals(started(fake), ["NOS", "GOS", "AOS"])
    assertEquals(fake.bootId, 1, "no reboot")
    assertEquals(fake.dogNote.DEB_UPGRADE_STATUS, 0)
    assert(fake.out.some((l) => l.includes("AOS: FAILED")))
})

Deno.test("a step needs its typed confirmation; anything else changes nothing", async () => {
    const fake = fakeDog((f) => (f.answers = ["yes"]))
    assertEquals(await applyStep(fakeIo(fake), "nos", release(), {}), 1)
    assertEquals(changing(fake), [])
    assertEquals(fake.asked, ["type NOS to go ahead (anything else stops): "])
    assert(fake.out.some((l) => l.includes("not confirmed")))
})

Deno.test("a step refuses out of order, in rust mode, without the e-stop, on a low battery or with no basic_server", async () => {
    const cases: [string, (f: Fake) => void, string][] = [
        ["order", () => {}, "NOS isn't on 1.2.0.1 yet"],
        ["rust", (f) => (f.mode = "rust"), "boot_mode vendor --now"],
        ["estop", (f) => (f.robot = { ...f.robot!, estop: false }), "hard e-stop isn't pressed"],
        ["battery", (f) => (f.robot = { ...f.robot!, batteries: [8, 5] }), "battery is low"],
        ["silent", (f) => (f.robot = null), "basic_server doesn't answer"],
    ]
    for (const [name, change, expected] of cases) {
        const fake = fakeDog(change)
        const step = name === "order" ? "aos" : "nos"
        assertEquals(await applyStep(fakeIo(fake), step, release(), {}), 1, name)
        assertEquals(changing(fake), [], `${name}: nothing changed`)
        assertEquals(fake.asked, [], `${name}: not even asked`)
        assert(fake.out.some((l) => l.includes(expected)), `${name}: says ${expected}`)
    }
})

Deno.test("the warning says what the step touches: package versions, /boot, files changed since install", async () => {
    const fake = fakeDog((f) => (f.answers = []))
    await applyStep(fakeIo(fake), "gos", release(), {})
    const text = fake.out.join("\n")
    assertStringIncludes(text, "drddslib 1.1.4 -> 1.2.11")
    assertStringIncludes(text, "replaces the kernel and device trees in /boot")
    assertStringIncludes(text, "/boot/rk3588-ysc-linux-ca9b-customer_old_v2_0.dtb")
    assertStringIncludes(text, "m20tool setup")
})

Deno.test("dry runs check and print, change nothing, ask nothing", async () => {
    const fake = fakeDog()
    assertEquals(await applyAll(fakeIo(fake), { dryRun: true }), 1, "AOS can't be ready before NOS and GOS")
    assertEquals(changing(fake), [])
    assertEquals(fake.asked, [])
    const text = fake.out.join("\n")
    assertStringIncludes(text, "systemd-run --unit=m20tool-ota-NOS.service")
    assertStringIncludes(text, "aos_install/install.sh CA9B_103.debs")
    assertStringIncludes(text, "would save the dog's 1.1.7 for rollback")
})

Deno.test("rollback installs the release saved before the update, the same way", async () => {
    const fake = fakeDog()
    assertEquals(await applyAll(fakeIo(fake), {}), 0)
    fake.files.AOS.add(`${stageDir("1.2.0.1")}/previous_version`)
    fake.releases.set("1.1.7", { note: release("1.1.7", OLD), packages: OLD })
    for (const d of release("1.1.7", OLD).DEBS) {
        fake.files.AOS.add(`${stageDir("1.1.7")}/${d.deb}`)
    }
    fake.answers = ["NOS", "GOS", "AOS"]
    fake.log.length = 0
    const io = fakeIo(fake)
    const run = io.run
    io.run = (board, command, options) =>
        command.startsWith(`cat ${stageDir("1.2.0.1")}/previous_version`)
            ? Promise.resolve({ code: 0, stdout: "1.1.7", stderr: "" })
            : run(board, command, options)
    assertEquals(await rollback(io, {}), 0)
    assertEquals(started(fake), ["NOS", "GOS", "AOS"])
    assertEquals(fake.packages.AOS.get("rl_deploy"), "1.5.8")
    assertEquals(fake.dogNote.VERSION, "1.1.7")
})

Deno.test("changes: versions, installers, motor firmware, app, every package that changes, the notes; read-only", async () => {
    const fake = fakeDog()
    assertEquals(await changes(fakeIo(fake), { release: "1.2.0.1" }), 0)
    const text = fake.out.join("\n")
    assertStringIncludes(text, "dog: M20 PRO 1.1.7")
    assertStringIncludes(text, "release: 1.2.0.1 (newer)")
    assertStringIncludes(text, "AOS installer: CA9B_103_2511111512.debs -> CA9B_103.debs")
    assertStringIncludes(text, "motor firmware (ECAN): V2.0.8 -> V2.0.15")
    assertStringIncludes(text, "controller app (the handheld): 1.5.26 -> 1.5.26")
    assertStringIncludes(text, "rl_deploy 1.5.8 -> 1.5.55")
    assertStringIncludes(text, "ros-foxy-grid-map-core (new) -> 1.6.4")
    assertStringIncludes(text, "### notes for 1.2.0.1")
    assertEquals(changing(fake), [])
})

Deno.test("set-key writes the key root-only on AOS, the key on stdin only", async () => {
    const fake = fakeDog()
    const io = fakeIo(fake)
    const seen: { command: string; input?: string; root?: boolean }[] = []
    io.run = (_board, command, options = {}) => {
        seen.push({ command, input: options.input, root: options.root })
        return Promise.resolve({ code: 0, stdout: "", stderr: "" })
    }
    assertEquals(await setKey(io, { accessKey: "AK", secretKey: "SECRET-not-in-commands" }, false), 0)
    assertEquals(seen.length, 1)
    assert(seen[0].root)
    assertStringIncludes(seen[0].command, "umask 077")
    assertStringIncludes(seen[0].command, `chmod 600 ${KEY_FILE}.new`)
    assert(!seen[0].command.includes("SECRET"))
    assertStringIncludes(seen[0].input!, "SECRET-not-in-commands")
    assert(!fake.out.join("\n").includes("SECRET"))
})

Deno.test("nothing staged: apply says to download first", async () => {
    const fake = fakeDog((f) => f.files.AOS.delete(`${stageDir("1.2.0.1")}/release_note.json`))
    await assertRejects(() => pickRelease(fakeIo(fake)), Error, "m20tool update download first")
})
