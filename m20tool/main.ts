// m20tool: set up and operate a Deep Robotics M20. `m20tool help` says how to reach the dog; README.md has the rest.
import { Command } from "@cliffy/command"
import { $ } from "dax"
import { DEFAULT_HOST, REPORT_BASIC } from "../backend/basic_server.ts"
import {
    BOARD_PASSWORD,
    BOARD_PASSWORD_ENV,
    DOCK_LOG,
    GOS_CABLE_IP,
    GOS_IP,
    HELP,
    HOTSPOT_PASSWORD,
    passwords,
    TAILSCALE_GOS,
    usePasswords,
    USER,
    VERSION,
} from "./dog.ts"
import {
    AOS_SERVICES,
    type AosService,
    type CommandName,
    COMMANDS,
    dock,
    Fail,
    Link,
    restartAosService,
} from "./robot.ts"
import { networkingManager } from "./networking.ts"
import { cleanupRunners, findDog, installSteps, prepare, runStep, setup, setupStep } from "./setup.ts"
import { boardStep } from "./board_step.ts"
import { DIMOS_CHECKOUT, hostParamsFrom } from "./dimos_host.ts"
import { type Board, run, sshArgs, sshPortOpen } from "./remote.ts"
import { compiled } from "./install.ts"
import { SWITCH_DIR } from "./switch.ts"
import { exec as localExec } from "./board.ts"
import { boardExec, describeStates, type Mode, query, type RobotState, switchMode, thisBoard } from "./modes.ts"
import { type BootMode, bootMode } from "./boot_mode.ts"

const HOME = Deno.env.get("HOME") ?? "."
const onBoard = () => Deno.networkInterfaces().some((i) => i.address.startsWith("10.21.31."))

type RobotOptions = { dryRun?: boolean; host?: string; foreground?: boolean; watch?: boolean; log?: string }

/** this program, as a command line (the compiled binary, or deno running main.ts) */
function self(): string[] {
    return compiled()
        ? [Deno.execPath()]
        : [Deno.execPath(), "run", "-A", "--unstable-net", new URL(import.meta.url).pathname]
}

/** Starts `m20tool dock --watch` detached (its own session: Deno's `detached`), logging to ~/m20_dock.log. */
function watchDockInBackground(host: string): Promise<string> {
    const log = `${HOME}/${DOCK_LOG}`
    const args = [...self(), "dock", "--watch", "--log", log, "--host", host]
    const child = new Deno.Command(args[0], {
        args: args.slice(1),
        detached: true,
        stdin: "null",
        stdout: "null",
        stderr: "null",
    }).spawn()
    child.unref()
    return Promise.resolve(
        `docking: the robot took the command; watching it in the background (pid ${child.pid}), log ${log}`,
    )
}

/** On a laptop where basic_server doesn't answer: the same command on GOS over ssh. */
async function overSsh(name: string, options: RobotOptions, extra: string[] = []): Promise<number> {
    let gos: Board | null = null
    for (
        const [target, shared] of [[`${USER}@${GOS_CABLE_IP}`, true], [`${USER}@${GOS_IP}`, true], [
            `${USER}@${TAILSCALE_GOS}`,
            false,
        ]] as const
    ) {
        if (await sshPortOpen(target.split("@")[1])) {
            gos = { name: "GOS", target, sharedAddress: shared }
            break
        }
    }
    if (!gos) {
        console.error(
            `basic_server (${DEFAULT_HOST}) doesn't answer from here and GOS isn't reachable (${GOS_CABLE_IP}, ${GOS_IP}, ${TAILSCALE_GOS}): see m20tool help`,
        )
        return 1
    }
    const remote = ["m20tool", name, ...(options.foreground ? ["--foreground"] : []), ...extra].join(" ")
    // an overridden board password goes over ssh's stdin into M20_BOARD_PASSWORD there, never on a command line
    const forward = passwords.board !== BOARD_PASSWORD
    console.error(
        `(${
            extra.length || ["mode", "rust_on", "vendor_on"].includes(name)
                ? "not on the dog"
                : "basic_server doesn't answer from here"
        }: running \`${remote}\` on GOS, ${gos.target})`,
    )
    const command = forward ? `IFS= read -r ${BOARD_PASSWORD_ENV}; export ${BOARD_PASSWORD_ENV}; ${remote}` : remote
    const ssh = $`ssh ${sshArgs(gos, false)} ${command}`.noThrow()
    const result = await (forward ? ssh.stdinText(`${passwords.board}\n`) : ssh)
    if (result.code === 127) {
        console.error("m20tool isn't installed on GOS: m20tool install-on-dog")
    }
    return result.code
}

async function robotCommand(name: CommandName, options: RobotOptions): Promise<number> {
    const explicit = options.host ?? Deno.env.get("M20_HOST")
    const host = explicit ?? DEFAULT_HOST
    let logFile: Deno.FsFile | null = null
    let out = (line: string) => {
        try {
            console.log(line)
        } catch (error) {
            // the reader went away (`| head`): keep going quietly, the robot command isn't the output's
            if (!(error instanceof Deno.errors.BrokenPipe)) {
                throw error
            }
        }
    }
    if (options.log) {
        logFile = Deno.openSync(options.log, { append: true, create: true })
        out = (line: string) => logFile!.writeSync(new TextEncoder().encode(`${new Date().toISOString()} ${line}\n`))
    }
    let link: Link
    try {
        link = new Link(host, !!options.dryRun, out)
    } catch (error) {
        console.error(`can't open a UDP socket: ${(error as Error).message}`)
        return 1
    }
    try {
        if (!options.dryRun && !explicit && !onBoard()) {
            // a laptop: only straight to basic_server if it answers (on the hotspot); nothing but heartbeats so far
            if (!(await link.report(REPORT_BASIC, 0, 2))) {
                link.close()
                return await overSsh(name, options)
            }
        }
        if (name === "dock") {
            const mode = options.watch ? "only" : options.foreground ? "foreground" : "background"
            await dock(link, mode, () => watchDockInBackground(host))
        } else {
            await COMMANDS[name].run(link)
        }
        return 0
    } catch (error) {
        const message = error instanceof Fail ? error.message : `basic_server at ${host}: ${(error as Error).message}`
        out(message)
        if (!options.log) {
            console.error(message)
        }
        return 1
    } finally {
        link.close()
        logFile?.close()
    }
}

let exitCode = 0
const cli = new Command()
    .name("m20tool")
    .version(VERSION)
    .description("Set up and operate a Deep Robotics M20 robot dog. `m20tool help` for the dog's addresses and logins.")
    .globalOption(
        "--board-password <password:string>",
        `Every board's login and AOS's sudo password, for a dog where it was changed (default: ${BOARD_PASSWORD}; never printed)`,
    )
    .globalOption(
        "--hotspot-password <password:string>",
        `The dog's hotspot (AP mode) password, for a dog where it was changed (default: ${HOTSPOT_PASSWORD}; never printed)`,
    )
    .globalAction((options) =>
        usePasswords(options.boardPassword ?? Deno.env.get(BOARD_PASSWORD_ENV), options.hotspotPassword)
    )
    .action(() => console.log(HELP))
    .command("help", "How to connect to the M20: boards, addresses, passwords, the hotspot (AP mode), the commands")
    .action(() => console.log(HELP))
    .command("setup", "Set up a dog from this computer (asks for the Wi-Fi to join; idempotent)")
    .option("--dry-run", "Run only the read-only checks; print every step and command, change nothing")
    .option(
        "--wifi-ssid [ssid:string]",
        "The Wi-Fi network for the dog (skips the question; with no value = leave Wi-Fi alone)",
    )
    .option("--wifi-password <password:string>", "Its password (skips the question)")
    .option("--gos <target:string>", "ssh target for GOS (default: the cable, the internal address, then Tailscale)")
    .option("--aos <target:string>", "ssh target for AOS (default: 10.21.31.103, through GOS)")
    .option("--laptop-iface <iface:string>", "This computer's interface with the direct cable (default: found)")
    .option("--skip <step-id:string>", "Don't run this step (an id as setup-step lists them; repeatable)", {
        collect: true,
    })
    .option("--dimos-checkout <path:string>", "dimos Hosts: the dimos checkout on GOS the blueprint root runs from", {
        default: DIMOS_CHECKOUT,
    })
    .option("--host-cpus <spec:string>", "dimos Hosts: a Host's cores (gos|aos|nos|nos-router=<list>)", {
        collect: true,
    })
    .option("--host-fragment-cpus <spec:string>", "dimos Hosts: its fragments' cores (empty = every core)", {
        collect: true,
    })
    .option("--host-nice <spec:string>", "dimos Hosts: a Host's nice level (gos|aos|nos|nos-router=<n>)", {
        collect: true,
    })
    .option("--router-rx-threads <n:integer>", "dimos Hosts: NOS's router's zenoh rx worker threads (default 4)")
    .action(async (options) => {
        exitCode = await setup({ ...options, ...hostParamsFrom(options), dryRun: !!options.dryRun })
    })
    .command(
        "setup-step",
        "Run one setup step on its own (its check first), or undo it with --revert; without an id, list them",
    )
    .arguments("[id:string]")
    .option("--revert", "Undo the step (puts back what it changed; each undo is idempotent too)")
    .option("--dry-run", "Run only the read-only check; print the commands it would run, change nothing")
    .option("--gos <target:string>", "ssh target for GOS")
    .option("--aos <target:string>", "ssh target for AOS")
    .option("--dimos-checkout <path:string>", "dimos Hosts: the dimos checkout on GOS the blueprint root runs from", {
        default: DIMOS_CHECKOUT,
    })
    .option("--host-cpus <spec:string>", "dimos Hosts: a Host's cores (gos|aos|nos|nos-router=<list>)", {
        collect: true,
    })
    .option("--host-fragment-cpus <spec:string>", "dimos Hosts: its fragments' cores (empty = every core)", {
        collect: true,
    })
    .option("--host-nice <spec:string>", "dimos Hosts: a Host's nice level (gos|aos|nos|nos-router=<n>)", {
        collect: true,
    })
    .option("--router-rx-threads <n:integer>", "dimos Hosts: NOS's router's zenoh rx worker threads (default 4)")
    .action(async (options, id?: string) => {
        exitCode = await setupStep(id, {
            ...options,
            ...hostParamsFrom(options),
            revert: !!options.revert,
            dryRun: !!options.dryRun,
        })
    })
    .command(
        "install-on-dog",
        "Install this m20tool on GOS and AOS (/usr/local/bin/m20tool) and their docs (~/readme, ~/AGENTS.md)",
    )
    .option("--dry-run", "Check and print, change nothing")
    .option("--gos <target:string>", "ssh target for GOS")
    .option("--aos <target:string>", "ssh target for AOS")
    .action(async (options) => {
        const dog = await findDog(options)
        if (!dog) {
            console.error("can't reach GOS: see m20tool help")
            exitCode = 1
            return
        }
        try {
            await prepare(dog)
            for (const step of installSteps(dog)) {
                if (!(await runStep(step, !!options.dryRun))) {
                    exitCode = 1
                }
            }
        } finally {
            await cleanupRunners()
        }
    })

for (const [service, info] of Object.entries(AOS_SERVICES)) {
    let command = new Command()
        .description(`Restart the vendor's ${info.unit} on AOS: ${info.effect}`)
        .option("--dry-run", "Print the commands it would run, run nothing")
    if (service === "rl_deploy") {
        command = command.option("--yes", "Restart it although a standing robot drops (required)")
    }
    cli.command(
        `restart_${service}`,
        command.action(async (options: { dryRun?: boolean; yes?: boolean }) => {
            if (service === "rl_deploy" && !options.yes && !options.dryRun) {
                console.error(`not restarting rl_deploy without --yes: ${info.effect}`)
                exitCode = 1
                return
            }
            try {
                await restartAosService(service as AosService, !!options.dryRun, console.log)
            } catch (error) {
                console.error((error as Error).message)
                exitCode = 1
            }
        }),
    )
}

/** The vendor units' switch, run on the boards (a laptop runs it on GOS over ssh). */
async function modeCommand(mode: Mode | null, options: { dryRun?: boolean; force?: boolean }): Promise<number> {
    const here = thisBoard(Deno.networkInterfaces().map((i) => i.address))
    if (!here) {
        const extra = [...(options.dryRun ? ["--dry-run"] : []), ...(options.force ? ["--force"] : [])]
        return await overSsh(mode ? `${mode}_mode` : "mode", {}, extra)
    }
    const exec = boardExec(
        here,
        passwords.board,
        (target, command, stdin) =>
            run({ name: "GOS", target, sharedAddress: true }, command, { stdinText: stdin, timeoutSeconds: 120 }),
        (command, stdin) => localExec(["sh", "-c", command], stdin),
    )
    try {
        if (!mode) {
            describeStates(await query(exec)).forEach((line) => console.log(line))
            return 0
        }
        const robot = async (): Promise<RobotState> => {
            // heartbeats only, also in a dry run: the check is read-only
            const link = new Link(DEFAULT_HOST, false, () => {})
            try {
                const basic = await link.basic(0, 3)
                return { motion: basic!.MotionState as number, charge: basic!.Charge as number }
            } catch {
                return null
            } finally {
                link.close()
            }
        }
        return await switchMode(mode, exec, robot, { dryRun: !!options.dryRun, force: !!options.force }, console.log)
    } catch (error) {
        console.error((error as Error).message)
        return 1
    }
}

cli.command("mode", "Show which mode the dog is in: vendor (DrDDS stack on), rust (all of it off at boot), or mixed")
    .action(async () => {
        exitCode = await modeCommand(null, {})
    })
for (const mode of ["rust", "vendor"] as const) {
    cli.command(
        `${mode}_mode`,
        new Command()
            .description(
                mode === "rust"
                    ? "Disable, mask and stop every vendor DrDDS service on GOS, AOS and NOS (and the drdds-zenoh-bridge), persistently: only dimos runs; the robot can't stand. Refuses unless it is sitting or docked"
                    : "Unmask, enable and start the vendor DrDDS services again (as before rust_mode), in a safe order",
            )
            .option("--dry-run", "Read the current state and print every command, change nothing")
            .option("--force", "Switch although basic_server doesn't report the robot sitting or docked", {
                hidden: mode === "vendor",
            })
            .action(async (options: { dryRun?: boolean; force?: boolean }) => {
                exitCode = await modeCommand(mode, options)
            }),
    )
}

cli.command(
    "boot_mode",
    new Command()
        .description(
            "What the dog comes up in at its next boot, nothing started or stopped now: rust (the state rust_on leaves, NOS's Host as the router, AOS's cameras free) or vendor (as shipped)",
        )
        .arguments("<mode:string>")
        .option("--dry-run", "Print each board's script, change nothing")
        .action(async (options: { dryRun?: boolean }, mode: string) => {
            if (mode !== "rust" && mode !== "vendor") {
                console.error("boot_mode takes rust or vendor")
                exitCode = 1
                return
            }
            const here = thisBoard(Deno.networkInterfaces().map((i) => i.address))
            if (!here) {
                exitCode = await overSsh(`boot_mode ${mode}`, {}, options.dryRun ? ["--dry-run"] : [])
                return
            }
            const exec = boardExec(
                here,
                passwords.board,
                (target, command, stdin) =>
                    run({ name: "GOS", target, sharedAddress: true }, command, {
                        stdinText: stdin,
                        timeoutSeconds: 120,
                    }),
                (command, stdin) => localExec(["sh", "-c", command], stdin),
            )
            exitCode = await bootMode(mode as BootMode, exec, { dryRun: !!options.dryRun }, console.log)
        }),
)

const SWITCH_HELP = {
    rust_on:
        "Vendor stack off, rust m20 on (not across reboots): stop the vendor units, NOS's Host as the router, restart the Hosts, `dimos run m20` with dimos's controller walking. The dog must be down. Extra args go to `dimos run m20`; a premap: MAP_FILE in ~/.config/m20tool/switch.conf",
    vendor_on: "Back from rust_on: stop the dimos run, start the vendor units (rl_deploy walks). The dog must be down",
}

/** rust_on's raw args without --board-password / --hotspot-password (cliffy leaves raw args alone), applying those */
function takePasswords(args: string[]): string[] {
    const found: Record<string, string> = {}
    const rest: string[] = []
    for (let i = 0; i < args.length; i++) {
        const [flag, inline] = args[i].split(/=(.*)/s)
        if (flag === "--board-password" || flag === "--hotspot-password") {
            found[flag] = inline ?? args[++i] ?? ""
        } else {
            rest.push(args[i])
        }
    }
    usePasswords(found["--board-password"] ?? passwords.board, found["--hotspot-password"] ?? passwords.hotspot)
    return rest
}

/** GOS's rust_on.sh / vendor_on.sh (setup's gos/rust-switch): run there, a laptop runs them on GOS over ssh. An
 * overridden board password reaches the scripts as M20_BOARD_PASSWORD (config.sh's PW otherwise). */
async function switchCommand(name: "rust_on" | "vendor_on", rawArgs: string[]): Promise<number> {
    const args = takePasswords(rawArgs)
    if (args.some((arg) => arg === "--help" || arg === "-h")) {
        console.log(`m20tool ${name}${name === "rust_on" ? " [dimos run m20 args...]" : ""}: ${SWITCH_HELP[name]}`)
        return 0
    }
    const here = thisBoard(Deno.networkInterfaces().map((i) => i.address))
    if (!here) {
        return await overSsh(name, {}, args.map((arg) => `'${arg.replaceAll("'", `'\\''`)}'`))
    }
    if (here !== "GOS") {
        console.error(`${name} runs on GOS (this is ${here})`)
        return 1
    }
    const script = `${SWITCH_DIR}/${name}.sh`
    try {
        Deno.statSync(script)
    } catch {
        console.error(`no ${script}: m20tool setup-step gos/rust-switch`)
        return 1
    }
    const env: Record<string, string> = passwords.board === BOARD_PASSWORD
        ? {}
        : { [BOARD_PASSWORD_ENV]: passwords.board }
    return (await new Deno.Command("bash", { args: [script, ...args], env }).spawn().status).code
}

cli.command(
    "rust_on",
    new Command()
        .description(SWITCH_HELP.rust_on)
        .arguments("[args...:string]")
        .useRawArgs()
        .action(async (_options: unknown, ...args: string[]) => {
            exitCode = await switchCommand("rust_on", args)
        }),
)
cli.command(
    "vendor_on",
    new Command()
        .description(SWITCH_HELP.vendor_on)
        .action(async () => {
            exitCode = await switchCommand("vendor_on", [])
        }),
)

for (const [name, info] of Object.entries(COMMANDS)) {
    let command = new Command()
        .description(info.about)
        .option("--dry-run", "Print every frame it would send (host, port, protocol, JSON, header) and send nothing")
        .option("--host <host:string>", `basic_server's address (default: M20_HOST, else ${DEFAULT_HOST})`)
    if (name === "dock") {
        command = command
            .option("--foreground", "Watch the docking here until it ends (up to 150 s) instead of in the background")
            .option("--watch", "Only watch a docking that's already started (the background part)", { hidden: true })
            .option("--log <path:string>", "Write to this file instead of stdout", { hidden: true })
    }
    cli.command(
        name,
        command.action(async (options: RobotOptions) => {
            exitCode = await robotCommand(name as CommandName, options)
        }),
    )
}

// the top-level --help is the dog's own help (addresses, logins, the hotspot); --version is plain for scripts
if (Deno.args[0] === "board-step") {
    // what setup runs on a board (board_step.ts); not for people
    Deno.exit(await boardStep(Deno.args.slice(1)))
} else if (Deno.args[0] === "networking-manager") {
    // DimOS Desktop's networking override on GOS runs this (networking.ts); not for people
    Deno.exit(await networkingManager(Deno.args.slice(1)))
} else if (Deno.args.length === 1 && ["--help", "-h"].includes(Deno.args[0])) {
    console.log(HELP)
} else if (Deno.args.length === 1 && ["--version", "-V"].includes(Deno.args[0])) {
    console.log(`m20tool ${VERSION}`)
} else {
    await cli.parse(Deno.args)
}
Deno.exit(exitCode)
