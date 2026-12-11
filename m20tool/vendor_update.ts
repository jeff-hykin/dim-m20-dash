// m20tool update: the vendor's own software update (Deep Robotics' OTA), the steps their Android app takes, one board at
// a time, each verified before the next. Read from the app (com.bdca.yunshenchu.app.ca9.pad 1.5.26: OtaCloudUtils,
// OtaUpdateManager, DogSshUtils) and the 1.1.7 and 1.2.0.1 installers.
//
// What the app does: reads the dog's /var/opt/robot/release_note.json, fetches the cloud's (a Qiniu bucket, each URL
// signed with HMAC-SHA1 and good for 5 min), downloads CA9B_103/104/106.debs, uploads all three and the cloud
// release_note.json to AOS's /var/opt/robot, and runs only AOS's (autoInstall) with nohup. Each .debs is a makeself
// archive: .deb packages and an install.sh. AOS's install.sh ssh-copy-ids root's key to NOS and GOS, copies their
// installers over and runs them (without checking how they went), dpkg -i's its own packages, sets
// DEB_UPGRADE_STATUS 1, enables firmware_upgrade.service and reboots AOS; on that boot the service flashes the motor
// (ECAN) firmware from /opt/robot/share/ecan_master/bin and sets FIRMWARE_UPGRADE_STATUS 1.
//
// m20tool runs the same installers, but: NOS's and GOS's on their own boards (as AOS's install.sh would run them), then
// AOS's install.sh without its NOS/GOS part and with a check that stops it before the status, the firmware service and
// the reboot unless every package landed. Each install runs in a systemd unit on its board (log in the staging
// folder), so a dropped ssh never cuts dpkg off: a rerun waits for it, or skips what is already installed. A step
// counts as done only when every package of its installer is installed at the installer's version.
import { encodeBase64Url } from "@std/encoding"
import { DEFAULT_HOST, REPORT_DEVICE } from "../backend/basic_server.ts"
import { registerSecret } from "./scripts.ts"
import { BOARD_IPS, type BoardName, currentMode, type Exec, query } from "./modes.ts"
import { type Board, run, type RunResult, sshArgs } from "./remote.ts"
import { passwords, USER } from "./dog.ts"
import { Link } from "./robot.ts"
import { exec as localExec } from "./board.ts"

export const CLOUD = "http://installrun.deeprobotics.cn"
/** on AOS, root only: the cloud's access and secret key (`m20tool update set-key`), never in the repo */
export const KEY_FILE = "/var/opt/robot/data/m20tool/ota_cloud_key"
/** the dog's release note: what it runs, and the upgrade statuses its installers set */
export const DOG_NOTE = "/var/opt/robot/release_note.json"
/** where the vendor's installers run from (NOS's and GOS's md5 their own file there) */
export const INSTALL_DIR = "/var/opt/robot"
/** on AOS: one folder per release, its installers and release_note.json (the app keeps them in /var/opt/robot) */
export const stageDir = (version: string) => `/var/opt/robot/data/ota_${version}`
/** on every board: the install logs */
export const logFile = (version: string, board: BoardName) => `${stageDir(version)}/install_${board}.log`
export const unitName = (board: BoardName) => `m20tool-ota-${board}.service`
/** the app's: a signed URL is good for 5 min */
const URL_LIFETIME_SECONDS = 300
/** the app's: AOS needs 100 MB free; m20tool also wants room for the installer and its unpacked copy */
const MIN_FREE_MB = 100
/** the app's: refuses while both battery packs are under 10 % */
const MIN_BATTERY_PERCENT = 10
const MB = 1024 * 1024

export type Deb = { host: BoardName; deb: string; version: string; md5: string; autoInstall?: boolean }
export type ReleaseNote = {
    PRODUCT_NAME: string
    DEVICE_TYPE: string
    VERSION: string
    DEBS: Deb[]
    ECAN?: string
    APP?: { deb: string; version: string; forceUpgrade?: boolean }
    README?: Record<string, string>
    HardEmergencyStop?: boolean
    DEB_UPGRADE_STATUS?: number
    FIRMWARE_UPGRADE_STATUS?: number
}
export type CloudKey = { accessKey: string; secretKey: string }
export type RobotHealth = { motion: number; charge: number; estop: boolean; batteries: number[] }
export type Step = "nos" | "gos" | "aos" | "ecan"
export const STEPS: Step[] = ["nos", "gos", "aos", "ecan"]
const BOARD_OF: Record<Exclude<Step, "ecan">, BoardName> = { nos: "NOS", gos: "GOS", aos: "AOS" }

export type RunOptions = { root?: boolean; input?: string; timeoutSeconds?: number }
/** a file on a board, or on this machine (board null) */
export type Place = { board: BoardName | null; path: string }
/** How m20tool reaches the dog and the person running it (main.ts wires the real one; the tests a fake). */
export type UpdateIo = {
    /** a shell command on a board, as `user` or root (sudo, the board password first on its stdin, then `input`) */
    run: (board: BoardName, command: string, options?: RunOptions) => Promise<RunResult>
    /** copies a file to a board (as `user`) from this machine or another board */
    copy: (from: Place, to: Place & { board: BoardName }) => Promise<RunResult>
    /** downloads a URL to a file on this machine; its size from a HEAD first (null: unknown) */
    download: (url: string, path: string) => Promise<void>
    size: (url: string) => Promise<number | null>
    /** basic_server's state (heartbeats only), null when it doesn't answer */
    robot: () => Promise<RobotHealth | null>
    /** one line typed by the person, null when there is nobody (no input) */
    ask: (prompt: string) => Promise<string | null>
    sleep: (seconds: number) => Promise<void>
    /** a fresh folder on this machine */
    tempDir: () => Promise<string>
    out: (line: string) => void
}
export type UpdateOptions = { dryRun?: boolean; release?: string; timeoutMinutes?: number; lang?: string }

const quote = (word: string) => /^[\w@%+=:,./-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'`
const megabytes = (bytes: number) => `${Math.round(bytes / MB)} MB`

// ---------------------------------------------------------------------------------------------------------- the cloud

/** The app's signed URL: `<url>?e=<expiry>&token=<access key>:<urlsafe base64 HMAC-SHA1 of "<url>?e=<expiry>">`. */
export async function signedUrl(url: string, key: CloudKey, nowSeconds: number): Promise<string> {
    const withExpiry = `${url}?e=${Math.floor(nowSeconds) + URL_LIFETIME_SECONDS}`
    const encoder = new TextEncoder()
    const hmacKey = await crypto.subtle.importKey(
        "raw",
        encoder.encode(key.secretKey),
        { name: "HMAC", hash: "SHA-1" },
        false,
        ["sign"],
    )
    const signature = new Uint8Array(await crypto.subtle.sign("HMAC", hmacKey, encoder.encode(withExpiry)))
    return `${withExpiry}&token=${key.accessKey}:${encodeBase64Url(signature)}`
}
export const noteUrl = (product: string, device: string) => `${CLOUD}/${product}/${device}/release_note.json`
/** a release's file: /<product>/<device>/<version>/<AOS|NOS|GOS|APP>/<file> */
export const fileUrl = (note: ReleaseNote, host: string, file: string) =>
    `${CLOUD}/${note.PRODUCT_NAME}/${note.DEVICE_TYPE}/${note.VERSION}/${host}/${encodeURIComponent(file)}`

export function parseKey(text: string): CloudKey {
    const parsed = JSON.parse(text)
    if (typeof parsed.accessKey !== "string" || typeof parsed.secretKey !== "string") {
        throw new Error('the key file needs {"accessKey": "...", "secretKey": "..."}')
    }
    return { accessKey: parsed.accessKey.trim(), secretKey: parsed.secretKey.trim() }
}

/** The cloud key from AOS (root only); null when `m20tool update set-key` hasn't put it there. */
export async function readKey(io: UpdateIo): Promise<CloudKey | null> {
    const result = await io.run("AOS", `cat ${KEY_FILE} 2>/dev/null || true`, { root: true })
    if (result.code !== 0) {
        throw new Error(`can't read ${KEY_FILE} on AOS: ${result.stderr || result.stdout}`)
    }
    if (!result.stdout.trim()) {
        return null
    }
    const key = parseKey(result.stdout)
    registerSecret(key.secretKey)
    return key
}

/** Puts the cloud key on AOS: a root-only folder and file (0700 / 0600). */
export async function setKey(io: UpdateIo, key: CloudKey, dryRun: boolean): Promise<number> {
    const dir = KEY_FILE.slice(0, KEY_FILE.lastIndexOf("/"))
    const command =
        `umask 077 && mkdir -p ${dir} && chmod 700 ${dir} && cat > ${KEY_FILE}.new && chmod 600 ${KEY_FILE}.new && mv ${KEY_FILE}.new ${KEY_FILE}`
    io.out(`${dryRun ? "dry run: would run" : "running"} on AOS (root): ${command}   # the key on stdin`)
    if (dryRun) {
        return 0
    }
    registerSecret(key.secretKey)
    const result = await io.run("AOS", command, { root: true, input: `${JSON.stringify(key)}\n` })
    if (result.code !== 0) {
        io.out(`failed (${result.code}): ${result.stderr || result.stdout}`)
        return 1
    }
    io.out(`the cloud key is on AOS at ${KEY_FILE} (root only)`)
    return 0
}

// ------------------------------------------------------------------------------------------------- release notes

export function parseNote(text: string, where: string): ReleaseNote {
    let note: ReleaseNote
    try {
        note = JSON.parse(text)
    } catch (error) {
        throw new Error(`${where} isn't JSON: ${(error as Error).message}`)
    }
    if (!note.PRODUCT_NAME || !note.DEVICE_TYPE || !note.VERSION || !Array.isArray(note.DEBS)) {
        throw new Error(`${where} has no PRODUCT_NAME, DEVICE_TYPE, VERSION or DEBS`)
    }
    return note
}

export async function readDogNote(io: UpdateIo): Promise<ReleaseNote> {
    const result = await io.run("AOS", `cat ${DOG_NOTE}`)
    if (result.code !== 0) {
        throw new Error(`can't read ${DOG_NOTE} on AOS: ${result.stderr || result.stdout}`)
    }
    return parseNote(result.stdout, `AOS's ${DOG_NOTE}`)
}

/** The app's version order: numeric parts compared one by one. */
export function compareVersions(a: string, b: string): number {
    const pa = a.split(/[.-]/).map((p) => parseInt(p, 10) || 0)
    const pb = b.split(/[.-]/).map((p) => parseInt(p, 10) || 0)
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        if ((pa[i] ?? 0) !== (pb[i] ?? 0)) {
            return (pa[i] ?? 0) - (pb[i] ?? 0)
        }
    }
    return 0
}

/** The releases staged on AOS, newest first. */
export async function stagedVersions(io: UpdateIo): Promise<string[]> {
    const result = await io.run("AOS", `ls -d ${stageDir("")}* 2>/dev/null || true`)
    return result.stdout.split("\n").map((line) => line.trim()).filter((line) => line.startsWith(stageDir("")))
        .map((line) => line.slice(stageDir("").length)).filter((v) => /^[\w.-]+$/.test(v))
        .sort((a, b) => compareVersions(b, a))
}

/** A staged release's note (release_note.json, else release_note.cloud.json), null if it has none. */
export async function stagedNote(io: UpdateIo, version: string): Promise<ReleaseNote | null> {
    const dir = stageDir(version)
    const result = await io.run("AOS", `cat ${dir}/release_note.json 2>/dev/null || cat ${dir}/release_note.cloud.json`)
    return result.code === 0 && result.stdout.trim() ? parseNote(result.stdout, `${dir}'s release note`) : null
}

/** md5 of each staged installer on AOS (missing: absent) */
export async function stagedMd5s(io: UpdateIo, note: ReleaseNote): Promise<Map<string, string>> {
    const dir = stageDir(note.VERSION)
    const files = note.DEBS.map((d) => quote(`${dir}/${d.deb}`)).join(" ")
    const result = await io.run("AOS", `md5sum ${files} 2>/dev/null || true`, { timeoutSeconds: 300 })
    const sums = new Map<string, string>()
    for (const line of result.stdout.split("\n")) {
        const match = line.trim().match(/^([0-9a-f]{32})\s+(.+)$/)
        if (match) {
            sums.set(match[2].slice(match[2].lastIndexOf("/") + 1), match[1])
        }
    }
    return sums
}

/** The release to install: --release, else the newest staged one. */
export async function pickRelease(io: UpdateIo, release?: string): Promise<ReleaseNote> {
    const version = release ?? (await stagedVersions(io))[0]
    if (!version) {
        throw new Error(`nothing staged on AOS (${stageDir("<version>")}): m20tool update download first`)
    }
    const note = await stagedNote(io, version)
    if (!note) {
        throw new Error(`${stageDir(version)} on AOS has no release_note.json: m20tool update download`)
    }
    return note
}

// ----------------------------------------------------------------------------------------------------- download

/** Fetches the cloud's release note for this dog (signed with the key on AOS). */
export async function cloudNote(io: UpdateIo, key: CloudKey, dog: ReleaseNote): Promise<ReleaseNote> {
    const dir = await io.tempDir()
    const path = `${dir}/release_note.json`
    await io.download(await signedUrl(noteUrl(dog.PRODUCT_NAME, dog.DEVICE_TYPE), key, Date.now() / 1000), path)
    const note = parseNote(await Deno.readTextFile(path), "the cloud's release_note.json")
    await Deno.remove(dir, { recursive: true })
    if (note.PRODUCT_NAME !== dog.PRODUCT_NAME || note.DEVICE_TYPE !== dog.DEVICE_TYPE) {
        throw new Error(
            `the cloud's release is for ${note.PRODUCT_NAME} ${note.DEVICE_TYPE}, this dog is ${dog.PRODUCT_NAME} ${dog.DEVICE_TYPE}`,
        )
    }
    return note
}

/** a local release folder's files: release_note.json (or .cloud.json) and each installer as <deb> or <HOST>_<deb> */
function localRelease(dir: string): { note: ReleaseNote; noteText: string; files: Map<string, string> } {
    let noteText = ""
    for (const name of ["release_note.json", "release_note.cloud.json"]) {
        try {
            noteText = Deno.readTextFileSync(`${dir}/${name}`)
            break
        } catch {
            // the other name
        }
    }
    if (!noteText) {
        throw new Error(`${dir} has no release_note.json (or release_note.cloud.json)`)
    }
    const note = parseNote(noteText, `${dir}'s release note`)
    const files = new Map<string, string>()
    for (const deb of [...note.DEBS.map((d) => ({ host: d.host, file: d.deb })), ...appFile(note)]) {
        for (const name of [deb.file, `${deb.host}_${deb.file}`]) {
            try {
                Deno.statSync(`${dir}/${name}`)
                files.set(deb.file, `${dir}/${name}`)
                break
            } catch {
                // the other name
            }
        }
    }
    return { note, noteText, files }
}
const appFile = (note: ReleaseNote) => note.APP?.deb ? [{ host: "APP", file: note.APP.deb }] : []

/** Stages a release on AOS (stageDir): from the cloud, or from a folder on this machine (`from`). Skips installers
 * already there with the right md5; each one is checked against the release note's md5 on AOS. */
export async function download(
    io: UpdateIo,
    options: { from?: string; app?: boolean; dryRun?: boolean },
): Promise<number> {
    const dog = await readDogNote(io)
    let note: ReleaseNote
    let noteText: string
    let local: Map<string, string> | null = null
    let key: CloudKey | null = null
    if (options.from) {
        const release = localRelease(options.from)
        note = release.note
        noteText = release.noteText
        local = release.files
    } else {
        key = await readKey(io)
        if (!key) {
            io.out(`no cloud key on AOS (${KEY_FILE}): m20tool update set-key first`)
            return 1
        }
        note = await cloudNote(io, key, dog)
        noteText = JSON.stringify(note, null, 2)
    }
    if (note.PRODUCT_NAME !== dog.PRODUCT_NAME || note.DEVICE_TYPE !== dog.DEVICE_TYPE) {
        io.out(
            `that release is for ${note.PRODUCT_NAME} ${note.DEVICE_TYPE}; this dog is ${dog.PRODUCT_NAME} ${dog.DEVICE_TYPE}`,
        )
        return 1
    }
    const dir = stageDir(note.VERSION)
    const wanted = [...note.DEBS.map((d) => ({ host: d.host as string, file: d.deb, md5: d.md5 as string | null }))]
    if (options.app) {
        wanted.push(...appFile(note).map((f) => ({ ...f, md5: null })))
    }
    io.out(`release ${note.VERSION} (dog: ${dog.VERSION}) -> AOS ${dir}${options.from ? ` from ${options.from}` : ""}`)
    const have = await stagedMd5s(io, note)
    const missing = wanted.filter((w) => !w.md5 || have.get(w.file) !== w.md5)
    let total = 0
    for (const w of missing) {
        const size = local
            ? (local.has(w.file) ? Deno.statSync(local.get(w.file)!).size : null)
            : await io.size(await signedUrl(fileUrl(note, w.host, w.file), key!, Date.now() / 1000))
        if (size === null) {
            io.out(`${w.host} ${w.file}: ${local ? `not in ${options.from}` : "the cloud doesn't have it"}`)
            return 1
        }
        total += size
    }
    const free = await freeMb(io, "AOS", "/var/opt/robot/data")
    if (free !== null && free < total / MB + MIN_FREE_MB) {
        io.out(
            `AOS has ${free} MB free in /var/opt/robot/data; the download needs ${
                megabytes(total)
            } + ${MIN_FREE_MB} MB`,
        )
        return 1
    }
    for (const w of wanted.filter((w) => !missing.includes(w))) {
        io.out(`  ${w.host} ${w.file}: already staged (md5 ok)`)
    }
    if (options.dryRun) {
        missing.forEach((w) => io.out(`  ${w.host} ${w.file}: would ${local ? "copy" : "download"} it`))
        io.out(`dry run: would write ${dir}/release_note.json; nothing changed`)
        return 0
    }
    const made = await io.run(
        "AOS",
        `mkdir -p ${dir} && chown ${USER}: ${dir}`,
        { root: true },
    )
    if (made.code !== 0) {
        io.out(`can't make ${dir} on AOS: ${made.stderr || made.stdout}`)
        return 1
    }
    const temp = local ? null : await io.tempDir()
    try {
        for (const w of missing) {
            let source = local?.get(w.file)
            if (!source) {
                source = `${temp}/${w.file}`
                io.out(`  ${w.host} ${w.file}: downloading`)
                await io.download(await signedUrl(fileUrl(note, w.host, w.file), key!, Date.now() / 1000), source)
            }
            io.out(`  ${w.host} ${w.file}: copying to AOS`)
            const copied = await io.copy({ board: null, path: source }, { board: "AOS", path: `${dir}/${w.file}` })
            if (copied.code !== 0) {
                io.out(`copy to AOS failed: ${copied.stderr || copied.stdout}`)
                return 1
            }
            if (temp) {
                await Deno.remove(source)
            }
            if (w.md5) {
                const sum = (await stagedMd5s(io, note)).get(w.file)
                if (sum !== w.md5) {
                    io.out(`  ${w.file}: md5 ${sum ?? "missing"} on AOS, the release note says ${w.md5}: removed`)
                    await io.run("AOS", `rm -f ${quote(`${dir}/${w.file}`)}`)
                    return 1
                }
                io.out(`  ${w.host} ${w.file}: md5 ok`)
            }
        }
    } finally {
        if (temp) {
            await Deno.remove(temp, { recursive: true }).catch(() => {})
        }
    }
    const wrote = await io.run("AOS", `cat > ${dir}/release_note.json`, { input: `${noteText.trimEnd()}\n` })
    if (wrote.code !== 0) {
        io.out(`can't write ${dir}/release_note.json: ${wrote.stderr || wrote.stdout}`)
        return 1
    }
    io.out(`staged ${note.VERSION} on AOS in ${dir}; next: m20tool update changes, then m20tool update all`)
    return 0
}

// ------------------------------------------------------------------------------------------- what an installer holds

export type Package = { name: string; version: string; files: string[] }
export type Inspection = { packages: Package[]; script: string }

/** On AOS, as `user`: unpacks a staged installer to a temporary folder (makeself --noexec, which checks its own
 * checksums) and lists each .deb's package, version and its files under /boot and /etc, then the install.sh. */
export function inspectCommand(path: string): string {
    return [
        `d=$(mktemp -d /tmp/m20tool-ota-inspect.XXXXXX) && trap 'rm -rf "$d"' EXIT`,
        `sh ${quote(path)} --noexec --nox11 --target "$d" >/dev/null`,
        `find "$d" -name '*.deb' | sort | while IFS= read -r f; do echo "pkg|$(dpkg-deb -f "$f" Package)|$(dpkg-deb -f "$f" Version)|$(dpkg-deb -c "$f" | awk '{print $6}' | grep -E '^\\./(boot|etc)/.*[^/]$' | tr '\\n' ' ')"; done`,
        `echo '--- install.sh'`,
        `cat "$d/install.sh"`,
    ].join(" && ")
}

export function parseInspection(stdout: string): Inspection {
    const marker = stdout.indexOf("--- install.sh")
    const head = marker < 0 ? stdout : stdout.slice(0, marker)
    const packages: Package[] = []
    for (const line of head.split("\n")) {
        const [tag, name, version, files] = line.trim().split("|")
        if (tag === "pkg" && name && version) {
            packages.push({ name, version, files: (files ?? "").trim().split(/\s+/).filter(Boolean) })
        }
    }
    return { packages, script: marker < 0 ? "" : stdout.slice(marker + "--- install.sh".length).replace(/^\n/, "") }
}

export async function inspect(io: UpdateIo, note: ReleaseNote, deb: Deb): Promise<Inspection> {
    const result = await io.run("AOS", inspectCommand(`${stageDir(note.VERSION)}/${deb.deb}`), { timeoutSeconds: 600 })
    if (result.code !== 0) {
        throw new Error(`can't unpack ${deb.deb} on AOS: ${result.stderr || result.stdout}`)
    }
    const inspection = parseInspection(result.stdout)
    if (!inspection.packages.length || !inspection.script) {
        throw new Error(`${deb.deb} holds no packages or no install.sh`)
    }
    return inspection
}

/** installed packages on a board: name -> version ("ii" ones only) */
export async function installed(io: UpdateIo, board: BoardName): Promise<Map<string, string>> {
    const result = await io.run(board, `dpkg-query -W -f='\${db:Status-Abbrev}|\${Package}|\${Version}\\n'`)
    if (result.code !== 0) {
        throw new Error(`can't list ${board}'s packages: ${result.stderr || result.stdout}`)
    }
    const packages = new Map<string, string>()
    for (const line of result.stdout.split("\n")) {
        const [status, name, version] = line.trim().split("|")
        if (status?.startsWith("ii") && name) {
            packages.set(name, version)
        }
    }
    return packages
}

/** the packages not yet at the installer's version on that board */
export const missingPackages = (inspection: Inspection, have: Map<string, string>) =>
    inspection.packages.filter((p) => have.get(p.name) !== p.version)

/** Files of these packages changed on the board since dpkg installed them (dpkg -V): the install overwrites them; a
 * changed conffile (c) makes dpkg stop to ask. */
export async function changedFiles(io: UpdateIo, board: BoardName, names: string[]): Promise<string[]> {
    if (!names.length) {
        return []
    }
    const result = await io.run(board, `dpkg -V ${names.map(quote).join(" ")} 2>/dev/null || true`, {
        root: true,
        timeoutSeconds: 300,
    })
    return result.stdout.split("\n").map((l) => l.trimEnd()).filter((l) => /^[?.\w]{9} /.test(l))
}

/** What an install.sh does besides installing its packages, from its own lines. */
export function scriptActions(script: string): string[] {
    const actions: string[] = []
    const lines = script.split("\n").map((l) => l.trim())
    for (const line of lines) {
        const purge = line.match(/^sudo dpkg -[Pr] (\S+)/)
        if (purge) {
            actions.push(`removes the package ${purge[1]}`)
        }
    }
    if (lines.some((l) => /^sudo \.\/source\.sh/.test(l))) {
        actions.push("adds ROS 2 setup lines to /root/.bashrc")
    }
    if (lines.some((l) => /multicast-relay\.service/.test(l))) {
        actions.push("installs multicast-relay.service (lidar multicast relay, left disabled)")
    }
    if (lines.some((l) => /^sudo airy/.test(l))) {
        actions.push("recalibrates the lidars' clock sync (airy)")
    }
    if (lines.some((l) => /firmware_upgrade\.service/.test(l))) {
        actions.push(
            "writes /opt/robot/scripts/firmware_upgrade.sh and enables firmware_upgrade.service: on the next boot it flashes the motor (ECAN) firmware",
        )
    }
    if (lines.some((l) => /mcu_update/.test(l))) {
        actions.push("that boot also flashes the control MCU's firmware (mcu_update)")
    }
    if (lines.some((l) => /^sudo reboot/.test(l))) {
        actions.push("REBOOTS the board at the end")
    }
    return actions
}

// --------------------------------------------------------------------------------------------- AOS's install.sh

const PATCH_CHECK =
    `# m20tool: stop here (no upgrade status, no firmware service, no reboot) unless every package landed
m20tool_missing=0
while IFS='|' read -r m20tool_package m20tool_version; do
    if [ "$(dpkg-query -W -f='\${db:Status-Status} \${Version}' "$m20tool_package" 2>/dev/null)" != "installed $m20tool_version" ]; then
        log "m20tool: $m20tool_package is not installed at $m20tool_version" | tee -a "$LOG_FILE"
        m20tool_missing=1
    fi
done < ./m20tool_expected
if [ "$m20tool_missing" != 0 ]; then
    log "m20tool: not every package installed: stopped before the upgrade status, the firmware service and the reboot" | tee -a "$LOG_FILE"
    exit 1
fi`

/** AOS's install.sh without the part that installs NOS and GOS (m20tool did those first, each verified), and with a
 * check before it sets DEB_UPGRADE_STATUS: every package at its version, else it exits there (no firmware service, no
 * reboot). Throws on a script whose shape it doesn't know. */
export function patchAosScript(script: string): string {
    const lines = script.split("\n")
    const start = lines.findIndex((l) => /^check_ping "\$ip_104"/.test(l))
    const branch = lines.findIndex((l, i) => i > start && /^if \[\[ "\$ping_104"/.test(l))
    const end = lines.findIndex((l, i) => i > branch && /^fi\s*$/.test(l))
    if (start < 0 || branch < 0 || end < 0) {
        throw new Error(
            'AOS\'s install.sh has no NOS/GOS section m20tool knows (check_ping ... if [[ "$ping_104" ... fi)',
        )
    }
    const section = lines.slice(start, end + 1).join("\n")
    if (!section.includes(`install_deb_from_json "NOS"`) || !section.includes(`install_deb_from_json "GOS"`)) {
        throw new Error("AOS's install.sh's ping section doesn't install NOS and GOS: not the script m20tool knows")
    }
    const replaced = [
        ...lines.slice(0, start),
        `log "m20tool: NOS and GOS were installed on their own (m20tool update apply nos / gos)" | tee -a "$LOG_FILE"`,
        ...lines.slice(end + 1),
    ]
    const status = replaced.flatMap((l, i) => /^sudo sed .*"DEB_UPGRADE_STATUS"/.test(l) ? [i] : [])
    if (status.length !== 1) {
        throw new Error(`AOS's install.sh sets DEB_UPGRADE_STATUS in ${status.length} places, not one`)
    }
    const patched = [...replaced.slice(0, status[0]), PATCH_CHECK, ...replaced.slice(status[0])].join("\n")
    if (/^\s*(install_deb_from_json|setup_passwordless_login) "/m.test(patched)) {
        throw new Error("AOS's install.sh still reaches NOS or GOS after the patch")
    }
    return patched
}

// --------------------------------------------------------------------------------------------------- the dog's state

async function freeMb(io: UpdateIo, board: BoardName, path: string): Promise<number | null> {
    const result = await io.run(board, `df -Pm ${path} | tail -1`)
    const available = result.stdout.trim().split(/\s+/)[3]
    return result.code === 0 && /^\d+$/.test(available ?? "") ? parseInt(available, 10) : null
}

async function bootId(io: UpdateIo, board: BoardName): Promise<string | null> {
    const result = await io.run(board, "cat /proc/sys/kernel/random/boot_id", { timeoutSeconds: 20 })
    return result.code === 0 && result.stdout.trim() ? result.stdout.trim() : null
}

/** the dog's release note, null while AOS doesn't answer (rebooting) */
async function dogNoteOrNull(io: UpdateIo): Promise<ReleaseNote | null> {
    try {
        return await readDogNote(io)
    } catch {
        return null
    }
}

/** What must hold before any step: the same product, vendor mode (no m20 run), basic_server saying it's safe. */
export async function commonProblems(io: UpdateIo, note: ReleaseNote, dog: ReleaseNote): Promise<string[]> {
    const problems: string[] = []
    if (note.PRODUCT_NAME !== dog.PRODUCT_NAME || note.DEVICE_TYPE !== dog.DEVICE_TYPE) {
        problems.push(
            `the release is for ${note.PRODUCT_NAME} ${note.DEVICE_TYPE}, this dog is ${dog.PRODUCT_NAME} ${dog.DEVICE_TYPE}`,
        )
    }
    const exec: Exec = (board, command, root) => io.run(board, command, { root })
    const mode = currentMode(await query(exec)).mode
    if (mode !== "vendor") {
        problems.push(
            `the dog is in ${mode} mode: the installers restart the vendor services (a masked one fails its package) and the motor firmware flash needs rl_deploy, not our m20 run: m20tool boot_mode vendor --now first`,
        )
    }
    const run = await io.run("GOS", "systemctl is-active m20-run.service || true")
    if (run.stdout.trim() === "active") {
        problems.push(
            "m20-run.service runs on GOS (our m20 run drives the motors): m20tool boot_mode vendor --now first",
        )
    }
    const robot = await io.robot()
    if (!robot) {
        problems.push("basic_server doesn't answer: can't check the hard e-stop and the battery")
    } else {
        if (note.HardEmergencyStop !== false && !robot.estop) {
            problems.push("the hard e-stop isn't pressed: the release note says press it before upgrading")
        }
        if (!robot.batteries.length) {
            problems.push("no battery report from basic_server")
        } else if (Math.max(...robot.batteries) < MIN_BATTERY_PERCENT) {
            problems.push(`the battery is low (${robot.batteries.join(" % / ")} %): charge it first`)
        }
    }
    return problems
}

/** Can this step run: the steps before it done, its installer staged with the right md5, room on its board. */
async function stepProblems(
    io: UpdateIo,
    step: Step,
    note: ReleaseNote,
    done: (step: Step) => Promise<boolean>,
): Promise<string[]> {
    const problems: string[] = []
    const before = STEPS.slice(0, STEPS.indexOf(step))
    for (const earlier of before) {
        if (!(await done(earlier))) {
            problems.push(
                `${earlier.toUpperCase()} isn't on ${note.VERSION} yet (the vendor's order: ${
                    STEPS.map((s) => s.toUpperCase()).join(", ")
                }): m20tool update apply ${earlier}`,
            )
        }
    }
    if (step === "ecan") {
        const dog = await readDogNote(io)
        if (dog.VERSION !== note.VERSION || dog.DEB_UPGRADE_STATUS !== 1) {
            problems.push(
                `AOS's release note says ${dog.VERSION}, DEB_UPGRADE_STATUS ${dog.DEB_UPGRADE_STATUS}: apply aos first`,
            )
        }
        return problems
    }
    const board = BOARD_OF[step]
    const deb = note.DEBS.find((d) => d.host === board)!
    const staged = `${stageDir(note.VERSION)}/${deb.deb}`
    const sum = (await stagedMd5s(io, note)).get(deb.deb)
    if (sum !== deb.md5) {
        problems.push(`AOS:${staged}: md5 ${sum ?? "missing"}, the release note says ${deb.md5}`)
    }
    const size = await io.run("AOS", `stat -c %s ${quote(staged)}`)
    const needed = Math.ceil((2 * (parseInt(size.stdout.trim(), 10) || 0)) / MB) + MIN_FREE_MB
    for (const path of [INSTALL_DIR, "/tmp"]) {
        const free = await freeMb(io, board, path)
        if (free === null || free < needed) {
            problems.push(
                `${board} has ${
                    free ?? "?"
                } MB free in ${path}; ${deb.deb} needs ${needed} MB (it, unpacked, + ${MIN_FREE_MB})`,
            )
        }
    }
    return problems
}

// ------------------------------------------------------------------------------------------------------- changes

/** The dog's release vs the cloud's (or a staged one): each board's installer and packages, the motor firmware, the
 * controller app, and the release notes. Read-only. */
export async function changes(io: UpdateIo, options: UpdateOptions): Promise<number> {
    const dog = await readDogNote(io)
    let note: ReleaseNote | null = null
    if (options.release) {
        note = await stagedNote(io, options.release)
        if (!note) {
            io.out(`nothing staged for ${options.release} on AOS (${stageDir(options.release)})`)
            return 1
        }
    } else {
        const key = await readKey(io)
        if (key) {
            try {
                note = await cloudNote(io, key, dog)
            } catch (error) {
                io.out(`can't get the cloud's release note (${(error as Error).message}); the newest staged release:`)
            }
        } else {
            io.out(`no cloud key on AOS (${KEY_FILE}): m20tool update set-key; the newest staged release:`)
        }
        if (!note) {
            const newest = (await stagedVersions(io))[0]
            note = newest ? await stagedNote(io, newest) : null
        }
    }
    io.out(
        `dog: ${dog.PRODUCT_NAME} ${dog.DEVICE_TYPE} ${dog.VERSION} (DEB_UPGRADE_STATUS ${dog.DEB_UPGRADE_STATUS}, FIRMWARE_UPGRADE_STATUS ${dog.FIRMWARE_UPGRADE_STATUS})`,
    )
    if (!note) {
        io.out("no release to compare with (no cloud key, nothing staged)")
        return 1
    }
    const order = compareVersions(note.VERSION, dog.VERSION)
    io.out(
        `release: ${note.VERSION} ${order > 0 ? "(newer)" : order < 0 ? "(OLDER than the dog's)" : "(the dog's own)"}`,
    )
    const staged = await stagedMd5s(io, note)
    for (const deb of note.DEBS) {
        const before = dog.DEBS.find((d) => d.host === deb.host)
        io.out(
            `  ${deb.host} installer: ${before?.deb ?? "none"} -> ${deb.deb}${
                before?.md5 === deb.md5 ? " (same file)" : ""
            }   [${staged.get(deb.deb) === deb.md5 ? "staged" : "not staged"} on AOS]`,
        )
    }
    const bins = await io.run("AOS", "ls /opt/robot/share/ecan_master/bin/ 2>/dev/null | grep '\\.bin$' || true")
    io.out(
        `  motor firmware (ECAN): ${dog.ECAN ?? "?"} -> ${note.ECAN ?? "?"}${
            dog.ECAN === note.ECAN ? " (same)" : ""
        }   (AOS has ${
            bins.stdout.trim().split("\n").filter(Boolean).join(", ") || "no .bin"
        }); flashed on AOS's first boot after its install`,
    )
    if (note.APP) {
        io.out(
            `  controller app (the handheld): ${dog.APP?.version ?? "?"} -> ${note.APP.version}${
                note.APP.forceUpgrade ? " (the handheld insists on it)" : ""
            }; m20tool doesn't install it (download --app stages the apk on AOS)`,
        )
    }
    if (note.DEBS.every((d) => staged.get(d.deb) === d.md5)) {
        io.out("packages (installed on the board -> in the release):")
        for (const deb of note.DEBS) {
            const inspection = await inspect(io, note, deb)
            const have = await installed(io, deb.host)
            const changing = missingPackages(inspection, have)
            io.out(`  ${deb.host}: ${changing.length} of ${inspection.packages.length} packages change`)
            changing.forEach((p) => io.out(`    ${p.name} ${have.get(p.name) ?? "(new)"} -> ${p.version}`))
        }
    } else {
        io.out("packages: m20tool update download first (their versions come from the staged installers)")
    }
    const lang = note.README?.[options.lang ?? "en"] ? options.lang ?? "en" : note.README?.en ? "en" : "zh"
    const readme = note.README?.[lang]
    if (readme) {
        io.out(`release notes (${lang}):`)
        readme.split("\n").forEach((line) => io.out(`  ${line}`))
    }
    return 0
}

// ---------------------------------------------------------------------------------------------------------- apply

/** Is this step on `note`'s release: its board's packages all at the installer's versions (ecan: the dog's note says
 * FIRMWARE_UPGRADE_STATUS 1 for this release). */
async function isDone(io: UpdateIo, step: Step, note: ReleaseNote, cache: Map<string, Inspection>): Promise<boolean> {
    if (step === "ecan") {
        const dog = await readDogNote(io)
        return dog.VERSION === note.VERSION && dog.FIRMWARE_UPGRADE_STATUS === 1
    }
    const board = BOARD_OF[step]
    const inspection = await inspectCached(io, note, board, cache)
    return missingPackages(inspection, await installed(io, board)).length === 0
}

async function inspectCached(
    io: UpdateIo,
    note: ReleaseNote,
    board: BoardName,
    cache: Map<string, Inspection>,
): Promise<Inspection> {
    const deb = note.DEBS.find((d) => d.host === board)
    if (!deb) {
        throw new Error(`release ${note.VERSION} has no installer for ${board}`)
    }
    if (!cache.has(`${note.VERSION}/${deb.deb}`)) {
        cache.set(`${note.VERSION}/${deb.deb}`, await inspect(io, note, deb))
    }
    return cache.get(`${note.VERSION}/${deb.deb}`)!
}

/** The warning shown before a step: what its installer changes on its board, from the installer and the board. */
export function warning(
    step: Step,
    note: ReleaseNote,
    inspection: Inspection | null,
    have: Map<string, string> | null,
    changed: string[],
): string[] {
    if (step === "ecan") {
        return [
            `AOS: flash the motor (ECAN) firmware ${
                note.ECAN ?? ""
            } with the vendor's firmware_upgrade.service (FirmwareAssistant, every .bin in /opt/robot/share/ecan_master/bin)`,
            "  The joints' CAN master board is rewritten: keep the hard e-stop pressed, don't power off, don't touch the robot until it ends.",
            "  dimos's M20 controller talks to this firmware: test rust mode on the bench before walking.",
        ]
    }
    const board = BOARD_OF[step]
    const changing = inspection && have ? missingPackages(inspection, have) : []
    const lines = [
        `${board}: install the vendor's ${board} packages of ${note.VERSION} (${changing.length} of ${
            inspection?.packages.length ?? "?"
        } change) as root, with the vendor's own install.sh${step === "aos" ? " (without its NOS/GOS part)" : ""}`,
    ]
    changing.slice(0, 60).forEach((p) => lines.push(`    ${p.name} ${have?.get(p.name) ?? "(new)"} -> ${p.version}`))
    if (changing.length > 60) {
        lines.push(`    ... and ${changing.length - 60} more`)
    }
    const boot = (inspection?.packages ?? []).flatMap((p) => p.files.filter((f) => f.startsWith("./boot/")))
    if (boot.length) {
        lines.push(
            `  replaces the kernel and device trees in /boot (${boot.length} files): ${board} boots them next time`,
        )
    }
    if (inspection) {
        const script = step === "aos" ? patchAosScript(inspection.script) : inspection.script
        scriptActions(script).forEach((action) => lines.push(`  ${action}`))
    }
    if (step === "aos") {
        lines.push(
            `  first writes the release's note to ${DOG_NOTE} (the old one kept as release_note.json.before-m20tool)`,
            "  AOS runs motion control, basic_server and the Wi-Fi: the hotspot and Wi-Fi drop while it reboots. DON'T power off",
        )
    }
    if (changed.length) {
        lines.push(`  files changed on ${board} since dpkg installed them, which this overwrites:`)
        changed.forEach((line) => lines.push(`    ${line}`))
        if (changed.some((l) => /^\S{9} c /.test(l))) {
            lines.push("    (c = a conffile: dpkg stops to ask, and with nobody to answer, that package fails)")
        }
    }
    lines.push(
        "  Afterwards: m20tool setup (puts our fixes back where the vendor's files replaced them), m20tool boot_mode rust --now",
        "  for dimos; dimos's M20 stack was tested against the old vendor software: test it on the bench first.",
    )
    return lines
}

/** Waits for a board's install unit to end, printing its log as it grows; for AOS also ends once AOS rebooted. */
async function waitForUnit(
    io: UpdateIo,
    board: BoardName,
    version: string,
    timeoutMinutes: number,
    bootBefore: string | null,
): Promise<"done" | "rebooted" | "timeout"> {
    let shown = 0
    const deadline = Date.now() + timeoutMinutes * 60_000
    while (Date.now() < deadline) {
        // the log's new lines, each with its number (the output is trimmed, so lines are counted by number)
        const tail = await io.run(
            board,
            `awk -v from=${shown} 'NR > from && NR <= from + 500 { print NR "|" $0 }' ${
                logFile(version, board)
            } 2>/dev/null`,
            { root: true, timeoutSeconds: 30 },
        )
        for (const line of tail.stdout.split("\n")) {
            const match = line.match(/^(\d+)\|(.*)$/)
            if (match) {
                shown = parseInt(match[1], 10)
                io.out(`    | ${match[2]}`)
            }
        }
        if (bootBefore) {
            const now = await bootId(io, board)
            if (now && now !== bootBefore) {
                return "rebooted"
            }
        }
        const state = await io.run(board, `systemctl show -p ActiveState -p SubState ${unitName(board)}`, {
            timeoutSeconds: 30,
        })
        if (/ActiveState=failed/.test(state.stdout) || /SubState=exited/.test(state.stdout)) {
            return "done"
        }
        await io.sleep(10)
    }
    return "timeout"
}

type Command = { command: string; input?: "release note" }

/** The root commands that start a step's install on its board, for running and for --dry-run. */
export function startCommands(board: BoardName, note: ReleaseNote, deb: Deb): Command[] {
    const log = logFile(note.VERSION, board)
    const unit = unitName(board)
    const commands: Command[] = [
        {
            command: `systemctl stop ${unit} 2>/dev/null; systemctl reset-failed ${unit} 2>/dev/null; mkdir -p ${
                stageDir(note.VERSION)
            }`,
        },
    ]
    const output = `-p StandardOutput=append:${log} -p StandardError=append:${log}`
    if (board !== "AOS") {
        commands.push({
            command:
                `systemd-run --unit=${unit} --remain-after-exit -p WorkingDirectory=${INSTALL_DIR} ${output} /bin/bash ${INSTALL_DIR}/${deb.deb}`,
        })
        return commands
    }
    const dir = aosInstallDir(note)
    commands.push(
        { command: `[ -f ${DOG_NOTE}.before-m20tool ] || cp -p ${DOG_NOTE} ${DOG_NOTE}.before-m20tool` },
        { command: `cat > ${DOG_NOTE}.new && mv ${DOG_NOTE}.new ${DOG_NOTE}`, input: "release note" },
        {
            command:
                `systemd-run --unit=${unit} --remain-after-exit -p WorkingDirectory=${dir} ${output} /bin/bash ${dir}/install.sh ${deb.deb}`,
        },
    )
    return commands
}
const aosInstallDir = (note: ReleaseNote) => `${stageDir(note.VERSION)}/aos_install`

/** One step, after its checks and a typed confirmation: its installer onto its board, run, verified. */
export async function applyStep(
    io: UpdateIo,
    step: Step,
    note: ReleaseNote,
    options: UpdateOptions & { cache?: Map<string, Inspection>; checkedCommon?: boolean },
): Promise<number> {
    const cache = options.cache ?? new Map<string, Inspection>()
    const timeout = options.timeoutMinutes ?? 40
    const done = (s: Step) => isDone(io, s, note, cache)
    if (await done(step)) {
        io.out(`${step.toUpperCase()}: already on ${note.VERSION}`)
        return 0
    }
    const dog = await readDogNote(io)
    const problems = [
        ...(options.checkedCommon ? [] : await commonProblems(io, note, dog)),
        ...(await stepProblems(io, step, note, done)),
    ]
    const board: BoardName = step === "ecan" ? "AOS" : BOARD_OF[step]
    const deb = note.DEBS.find((d) => d.host === board)!
    const inspection = step === "ecan" ? null : await inspectCached(io, note, board, cache)
    const have = step === "ecan" ? null : await installed(io, board)
    const replaced = inspection && have
        ? missingPackages(inspection, have).map((p) => p.name).filter((n) => have.has(n))
        : []
    const changed = await changedFiles(io, board, replaced)
    let aosScript = ""
    if (step === "aos") {
        try {
            aosScript = patchAosScript(inspection!.script)
        } catch (error) {
            problems.push((error as Error).message)
        }
    }
    io.out("")
    try {
        warning(step, note, inspection, have, changed).forEach((line) => io.out(line))
    } catch (error) {
        problems.push((error as Error).message)
    }
    if (problems.length) {
        io.out(`not ${options.dryRun ? "ready" : "starting"}:`)
        problems.forEach((p) => io.out(`  - ${p}`))
    }
    if (options.dryRun) {
        io.out(`dry run: on ${board} it would (root):`)
        if (step === "ecan") {
            io.out(
                "  systemctl restart --no-block firmware_upgrade.service   # then wait for FIRMWARE_UPGRADE_STATUS 1",
            )
            return problems.length ? 1 : 0
        }
        await saveForRollback(io, dog, note, true)
        io.out(
            board === "AOS"
                ? `  cp ${stageDir(note.VERSION)}/${deb.deb} ${INSTALL_DIR}/ and unpack it to ${
                    aosInstallDir(note)
                }, its install.sh patched (no NOS/GOS part; stops before the status and the reboot unless every package landed)`
                : `  copy AOS:${stageDir(note.VERSION)}/${deb.deb} to ${board}:${INSTALL_DIR}/${deb.deb} (md5 checked)`,
        )
        startCommands(board, note, deb).forEach((c) =>
            io.out(`  ${c.command}${c.input ? `   # stdin: the ${c.input}` : ""}`)
        )
        io.out(`  then wait for it (log ${board}:${logFile(note.VERSION, board)}) and check every package's version`)
        return problems.length ? 1 : 0
    }
    if (problems.length) {
        return 1
    }
    const word = step === "ecan" ? "ECAN" : board
    const answer = await io.ask(`type ${word} to go ahead (anything else stops): `)
    if (answer?.trim() !== word) {
        io.out(`not confirmed: ${word} left as it is`)
        return 1
    }
    if (step === "ecan") {
        return await flashEcan(io, note, timeout, true)
    }
    await saveForRollback(io, dog, note, false)
    // the installer where its install.sh expects it (NOS's and GOS's md5 their own file there)
    const staged = `${stageDir(note.VERSION)}/${deb.deb}`
    const target = `${INSTALL_DIR}/${quote(deb.deb)}`
    let placed: RunResult
    if (board === "AOS") {
        placed = await io.run("AOS", `cp ${quote(staged)} ${target}`, { root: true, timeoutSeconds: 600 })
    } else {
        const temp = `/tmp/m20tool-ota-${deb.deb}`
        placed = await io.copy({ board: "AOS", path: staged }, { board, path: temp })
        if (placed.code === 0) {
            placed = await io.run(board, `mv ${quote(temp)} ${target}`, { root: true })
        }
    }
    if (placed.code !== 0) {
        io.out(`can't put ${deb.deb} on ${board}: ${placed.stderr || placed.stdout}`)
        return 1
    }
    const sum = await io.run(board, `md5sum ${target}`, { timeoutSeconds: 300 })
    if (!sum.stdout.startsWith(deb.md5)) {
        io.out(`${board}:${INSTALL_DIR}/${deb.deb}: md5 isn't ${deb.md5} (${sum.stdout || sum.stderr})`)
        return 1
    }
    let bootBefore: string | null = null
    if (board === "AOS") {
        const dir = aosInstallDir(note)
        const unpacked = await io.run(
            "AOS",
            `rm -rf ${dir} && sh ${target} --noexec --nox11 --target ${dir} >/dev/null`,
            {
                root: true,
                timeoutSeconds: 600,
            },
        )
        if (unpacked.code !== 0) {
            io.out(`can't unpack ${deb.deb} on AOS: ${unpacked.stderr || unpacked.stdout}`)
            return 1
        }
        const expected = inspection!.packages.map((p) => `${p.name}|${p.version}`).join("\n")
        for (const [file, content] of [["install.sh", aosScript], ["m20tool_expected", `${expected}\n`]]) {
            const wrote = await io.run("AOS", `cat > ${dir}/${file}`, { root: true, input: content })
            if (wrote.code !== 0) {
                io.out(`can't write AOS:${dir}/${file}: ${wrote.stderr || wrote.stdout}`)
                return 1
            }
        }
        bootBefore = await bootId(io, "AOS")
    }
    const releaseNote = `${JSON.stringify({ ...note, DEB_UPGRADE_STATUS: 0, FIRMWARE_UPGRADE_STATUS: 0 }, null, 2)}\n`
    for (const c of startCommands(board, note, deb)) {
        const result = await io.run(board, c.command, { root: true, input: c.input ? releaseNote : undefined })
        if (result.code !== 0 && !c.command.startsWith("systemctl stop")) {
            io.out(`can't start the install on ${board} (${c.command}): ${result.stderr || result.stdout}`)
            return 1
        }
    }
    io.out(
        `${board}: installing (unit ${unitName(board)}, log ${
            logFile(note.VERSION, board)
        }), waiting up to ${timeout} min`,
    )
    const ended = await waitForUnit(io, board, note.VERSION, timeout, bootBefore)
    if (ended === "timeout") {
        io.out(`${board}: still installing after ${timeout} min; rerun to keep waiting (it skips what is done)`)
        return 1
    }
    if (ended === "rebooted") {
        io.out("AOS rebooted (its installer's last step); waiting for it to answer again")
        if (!(await waitForBoard(io, "AOS", timeout))) {
            io.out(`AOS isn't back after ${timeout} min: check it before anything else`)
            return 1
        }
    }
    const missing = missingPackages(inspection!, await installed(io, board))
    if (missing.length) {
        io.out(`${board}: FAILED, ${missing.length} package(s) not at the release's version:`)
        missing.forEach((p) => io.out(`    ${p.name}: wanted ${p.version}`))
        io.out(`  log: ${board}:${logFile(note.VERSION, board)}; nothing after ${board} ran`)
        return 1
    }
    if (board === "AOS") {
        const after = await readDogNote(io)
        if (after.VERSION !== note.VERSION || after.DEB_UPGRADE_STATUS !== 1) {
            io.out(
                `AOS: the packages are in, but its release note says ${after.VERSION}, DEB_UPGRADE_STATUS ${after.DEB_UPGRADE_STATUS}`,
            )
            return 1
        }
    }
    io.out(`${board}: on ${note.VERSION}, every package checked`)
    return 0
}

async function waitForBoard(io: UpdateIo, board: BoardName, timeoutMinutes: number): Promise<boolean> {
    const deadline = Date.now() + timeoutMinutes * 60_000
    while (Date.now() < deadline) {
        if (await bootId(io, board)) {
            return true
        }
        await io.sleep(10)
    }
    return false
}

/** The motor firmware flash: firmware_upgrade.service, which AOS's boot starts after its install (or `start` now),
 * waited for until FIRMWARE_UPGRADE_STATUS is 1 or the service ends. */
async function flashEcan(io: UpdateIo, note: ReleaseNote, timeoutMinutes: number, start: boolean): Promise<number> {
    const show = "systemctl show -p ActiveState -p InvocationID firmware_upgrade.service"
    let before = ""
    if (start) {
        before = (await io.run("AOS", show)).stdout.match(/InvocationID=(\S*)/)?.[1] ?? ""
        const started = await io.run("AOS", "systemctl restart --no-block firmware_upgrade.service", { root: true })
        if (started.code !== 0) {
            io.out(`can't start firmware_upgrade.service: ${started.stderr || started.stdout}`)
            return 1
        }
    }
    io.out(`AOS: the motor firmware flash (firmware_upgrade.service), waiting up to ${timeoutMinutes} min`)
    const deadline = Date.now() + timeoutMinutes * 60_000
    while (Date.now() < deadline) {
        const dog = await dogNoteOrNull(io)
        if (dog && dog.VERSION === note.VERSION && dog.FIRMWARE_UPGRADE_STATUS === 1) {
            break
        }
        const state = await io.run("AOS", show, { timeoutSeconds: 30 })
        const invocation = state.stdout.match(/InvocationID=(\S*)/)?.[1] ?? ""
        if (/ActiveState=(active|failed)/.test(state.stdout) && invocation && invocation !== before) {
            break
        }
        await io.sleep(10)
    }
    const log = await io.run("AOS", "tail -n 12 /var/opt/robot/log/ota.log", { root: true })
    log.stdout.split("\n").filter(Boolean).forEach((line) => io.out(`    | ${line}`))
    const dog = await dogNoteOrNull(io)
    if (dog?.VERSION === note.VERSION && dog.FIRMWARE_UPGRADE_STATUS === 1) {
        io.out(`motor firmware: ${note.ECAN ?? "flashed"} (FIRMWARE_UPGRADE_STATUS 1)`)
        return 0
    }
    io.out(
        `motor firmware: FIRMWARE_UPGRADE_STATUS is ${
            dog?.FIRMWARE_UPGRADE_STATUS ?? "?"
        }: the flash didn't finish (log above, AOS:/var/opt/robot/log/ota.log); m20tool update apply ecan retries it`,
    )
    return 1
}

/** Saves what the dog runs now as a staged release (its release note, and its installers if AOS still has them), so
 * `m20tool update rollback` can put it back. Once per release. */
export async function saveForRollback(io: UpdateIo, dog: ReleaseNote, note: ReleaseNote, dryRun: boolean) {
    if (dog.VERSION === note.VERSION) {
        return
    }
    const dir = stageDir(dog.VERSION)
    if ((await io.run("AOS", `test -f ${dir}/release_note.json`)).code === 0) {
        return
    }
    const sums = await io.run(
        "AOS",
        `md5sum ${dog.DEBS.map((d) => quote(`${INSTALL_DIR}/${d.deb}`)).join(" ")} 2>/dev/null || true`,
        { timeoutSeconds: 300 },
    )
    const there = dog.DEBS.filter((d) => sums.stdout.includes(`${d.md5}  ${INSTALL_DIR}/${d.deb}`))
    io.out(
        `${
            dryRun
                ? "  would save"
                : "saving"
        } the dog's ${dog.VERSION} for rollback in AOS:${dir} (${there.length} of ${dog.DEBS.length} installers still on AOS)`,
    )
    if (dryRun) {
        return
    }
    const copies = there.map((d) => `cp -p ${quote(`${INSTALL_DIR}/${d.deb}`)} ${dir}/`)
    const saved = await io.run(
        "AOS",
        [`mkdir -p ${dir}`, ...copies, `cat > ${dir}/release_note.json`, `chown -R ${USER}: ${dir}`].join(" && "),
        {
            root: true,
            input: `${JSON.stringify({ ...dog, DEB_UPGRADE_STATUS: 0, FIRMWARE_UPGRADE_STATUS: 0 }, null, 2)}\n`,
            timeoutSeconds: 600,
        },
    )
    if (saved.code !== 0) {
        throw new Error(`can't save ${dog.VERSION} for rollback in AOS:${dir}: ${saved.stderr || saved.stdout}`)
    }
    await io.run("AOS", `echo ${quote(dog.VERSION)} > ${stageDir(note.VERSION)}/previous_version`)
}

/** Every step in the vendor's order (NOS, GOS, AOS, then the motor firmware on AOS's reboot), each confirmed and
 * verified before the next; stops at the first that fails. A rerun skips what is done. */
export async function applyAll(io: UpdateIo, options: UpdateOptions): Promise<number> {
    const note = await pickRelease(io, options.release)
    const dog = await readDogNote(io)
    io.out(
        `update ${dog.VERSION} -> ${note.VERSION}: NOS, GOS, AOS (it reboots), then the motor firmware (on that boot)`,
    )
    const problems = await commonProblems(io, note, dog)
    if (problems.length) {
        io.out(`not ${options.dryRun ? "ready" : "starting"}:`)
        problems.forEach((p) => io.out(`  - ${p}`))
        if (!options.dryRun) {
            return 1
        }
    }
    const cache = new Map<string, Inspection>()
    let failed = problems.length > 0
    for (const step of STEPS) {
        if (step === "ecan" && !options.dryRun) {
            const after = await readDogNote(io)
            if (after.VERSION === note.VERSION && after.FIRMWARE_UPGRADE_STATUS === 1) {
                io.out("ECAN: already flashed")
                continue
            }
            // AOS's reboot started firmware_upgrade.service: wait for it, don't start it again
            if (await flashEcan(io, note, options.timeoutMinutes ?? 40, false) !== 0) {
                io.out("stopped at the motor firmware")
                return 1
            }
            continue
        }
        if (await applyStep(io, step, note, { ...options, cache, checkedCommon: true }) !== 0) {
            if (options.dryRun) {
                failed = true
                continue
            }
            io.out(`stopped at ${step.toUpperCase()}: nothing after it ran`)
            return 1
        }
    }
    if (options.dryRun) {
        return failed ? 1 : 0
    }
    io.out(
        `the dog is on ${note.VERSION}. NOS and GOS boot their new kernel at their next boot: power-cycle when convenient.`,
    )
    io.out(
        "Then m20tool setup (puts our fixes back), m20tool boot_mode rust --now for dimos. m20tool update rollback goes back.",
    )
    return 0
}

/** The release saved before the last update (saveForRollback), installed the same way. */
export async function rollback(io: UpdateIo, options: UpdateOptions): Promise<number> {
    const dog = await readDogNote(io)
    const previous = await io.run("AOS", `cat ${stageDir(dog.VERSION)}/previous_version 2>/dev/null || true`)
    const version = options.release ?? previous.stdout.trim()
    if (!version) {
        io.out(
            `no release saved before ${dog.VERSION} (AOS:${
                stageDir(dog.VERSION)
            }/previous_version): --release <version>`,
        )
        return 1
    }
    io.out(
        `rollback ${dog.VERSION} -> ${version}: dpkg -i takes the older packages; packages new in ${dog.VERSION} stay`,
    )
    io.out("  untested: whether FirmwareAssistant flashes an older motor (ECAN) firmware back")
    return await applyAll(io, { ...options, release: version })
}

// ---------------------------------------------------------------------------------------------------- the robot

/** basic_server's motion, charge, hard e-stop and battery levels (empty bays left out) */
export function healthFrom(basic: Record<string, unknown>, device: Record<string, unknown> | null): RobotHealth {
    const battery = Object.fromEntries(
        Object.entries((device?.BatteryStatus ?? {}) as Record<string, unknown>).map(([k, v]) => [k.toLowerCase(), v]),
    )
    const batteries = ["left", "right"].filter((side) => battery[`voltage${side}`] !== 0)
        .map((side) => battery[`batterylevel${side}`]).filter((v): v is number => typeof v === "number")
    return { motion: basic.MotionState as number, charge: basic.Charge as number, estop: !!basic.HES, batteries }
}

// ------------------------------------------------------------------------------------------------- the real dog

/** a board as ssh reaches it, or this machine */
export type Reach = Board | "local"

/** The real io: commands over ssh (the boards' keys to each other), root through sudo with the board password on stdin
 * (any input goes through a 0600 temp file first, so it never mixes with the password), copies streamed. */
export function dogIo(boards: Record<BoardName, Reach>, out: (line: string) => void): UpdateIo {
    const plain = async (board: BoardName, command: string, input?: string, timeoutSeconds = 120) => {
        const reach = boards[board]
        return reach === "local"
            ? await localExec(["sh", "-c", command], input)
            : await run(reach, command, { stdinText: input, timeoutSeconds })
    }
    const io: UpdateIo = {
        run: async (board, command, options = {}) => {
            if (!options.root) {
                return await plain(board, command, options.input, options.timeoutSeconds)
            }
            let inputFile = ""
            if (options.input !== undefined) {
                const made = await plain(
                    board,
                    'umask 077 && f=$(mktemp /tmp/m20tool-in.XXXXXX) && cat > "$f" && echo "$f"',
                    options.input,
                )
                if (made.code !== 0) {
                    return made
                }
                inputFile = made.stdout.trim()
            }
            const body = inputFile
                ? `exec < ${inputFile}; rm -f ${inputFile}; ${command}`
                : `exec < /dev/null; ${command}`
            return await plain(
                board,
                `sudo -S -p '' sh -c ${quote(body)}`,
                `${passwords.board}\n`,
                options.timeoutSeconds,
            )
        },
        copy: async (from, to) => {
            const fromReach = from.board ? boards[from.board] : "local"
            const toReach = boards[to.board]
            const source = fromReach === "local"
                ? (await Deno.open(from.path)).readable
                : new Deno.Command("ssh", { args: [...sshArgs(fromReach), `cat ${quote(from.path)}`], stdout: "piped" })
                    .spawn().stdout
            if (toReach === "local") {
                const file = await Deno.open(to.path, { write: true, create: true, truncate: true })
                await source.pipeTo(file.writable)
                return { code: 0, stdout: "", stderr: "" }
            }
            const sink = new Deno.Command("ssh", {
                args: [...sshArgs(toReach), `cat > ${quote(to.path)}`],
                stdin: "piped",
                stdout: "piped",
                stderr: "piped",
            }).spawn()
            await source.pipeTo(sink.stdin)
            const result = await sink.output()
            return {
                code: result.code,
                stdout: new TextDecoder().decode(result.stdout).trim(),
                stderr: new TextDecoder().decode(result.stderr).trim(),
            }
        },
        download: async (url, path) => {
            const response = await fetch(url)
            if (!response.ok || !response.body) {
                await response.body?.cancel()
                throw new Error(`${url.split("?")[0]}: HTTP ${response.status}`)
            }
            const file = await Deno.open(path, { write: true, create: true, truncate: true })
            await response.body.pipeTo(file.writable)
        },
        size: async (url) => {
            const response = await fetch(url, { method: "HEAD" })
            await response.body?.cancel()
            const length = response.headers.get("content-length")
            return response.ok && length ? parseInt(length, 10) : null
        },
        robot: async () => {
            const link = new Link(DEFAULT_HOST, false, () => {})
            try {
                const basic = await link.basic(0, 3)
                return healthFrom(basic ?? {}, await link.report(REPORT_DEVICE, 0, 3))
            } catch {
                return null
            } finally {
                link.close()
            }
        },
        ask: async (prompt) => {
            await Deno.stdout.write(new TextEncoder().encode(prompt))
            const bytes: number[] = []
            const one = new Uint8Array(1)
            while (true) {
                const n = await Deno.stdin.read(one)
                if (n === null) {
                    return bytes.length ? new TextDecoder().decode(new Uint8Array(bytes)) : null
                }
                if (one[0] === 10) {
                    return new TextDecoder().decode(new Uint8Array(bytes))
                }
                bytes.push(one[0])
            }
        },
        sleep: (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000)),
        tempDir: () => Deno.makeTempDir({ prefix: "m20tool-ota-" }),
        out,
    }
    return io
}

/** this board runs locally, the others over ssh as `user` at their fixed addresses */
export function boardsFrom(here: BoardName): Record<BoardName, Reach> {
    const reach = (board: BoardName): Reach =>
        board === here ? "local" : { name: board, target: `${USER}@${BOARD_IPS[board]}`, sharedAddress: true }
    return { GOS: reach("GOS"), AOS: reach("AOS"), NOS: reach("NOS") }
}
