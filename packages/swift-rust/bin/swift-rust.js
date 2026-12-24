#!/usr/bin/env bun
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { delimiter, dirname, join, resolve } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import {
  isSupportedBunVersion,
  unsupportedBunMessage,
} from "./runtime/bun-version.mjs";

const here = dirname(realpathSync(fileURLToPath(import.meta.url)));
const packageRoot = resolve(here, "..");
const workspaceRoot = resolve(packageRoot, "../..");
const rawArgs = process.argv.slice(2);
const useNative = process.env.SWIFT_RUST_NATIVE === "1" || rawArgs.includes("--native");
const cleanArgs = rawArgs.filter((a) => a !== "--native");
const cmd = cleanArgs[0] || "help";
const rest = cleanArgs.slice(1);
const RESTART_EXIT_CODE = 77;

function cliError(code, title, help, command) {
  const lines = [`error[${code}]: ${title}`];
  if (help) lines.push(`  = help: ${help}`);
  if (command) lines.push(`           ${command}`);
  process.stderr.write(`${lines.join("\n")}\n`);
}

function findBun() {
  if (process.env.SWIFT_RUST_RUNTIME) return process.env.SWIFT_RUST_RUNTIME;
  if (process.versions && process.versions.bun) {
    return process.execPath;
  }
  const exe = process.platform === "win32" ? "bun.exe" : "bun";
  const candidates = [
    process.env.BUN_INSTALL ? join(process.env.BUN_INSTALL, "bin", exe) : null,
    join(process.env.USERPROFILE || "", ".bun", "bin", exe),
    join(process.env.HOME || "", ".bun", "bin", exe),
    ...String(process.env.PATH || "")
      .split(delimiter)
      .filter(Boolean)
      .map((dir) => join(dir, exe)),
    "/usr/local/bin/bun",
    "/opt/homebrew/bin/bun",
  ].filter(Boolean);
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
}

function checkBun(runtime) {
  const version =
    runtime === process.execPath && process.versions?.bun
      ? process.versions.bun
      : spawnSync(runtime, ["--version"], { encoding: "utf8" }).stdout?.trim();
  if (!isSupportedBunVersion(version)) {
    process.stderr.write(`${unsupportedBunMessage(version)}\n`);
    return false;
  }
  return true;
}

async function runBunScript(script, args, command, extraEnv = {}) {
  const runtime = findBun();
  if (!runtime) {
    cliError(
      "SR0073",
      `swift-rust ${command} requires Bun`,
      "install Bun 1.3.0 or newer and make sure `bun` is on PATH",
      "curl -fsSL https://bun.sh/install | bash",
    );
    return 1;
  }
  if (!checkBun(runtime)) return 1;
  const env = {
    ...process.env,
    ...(command === "build" ? { NODE_ENV: process.env.NODE_ENV || "production" } : {}),
    ...extraEnv,
  };
  const child = spawn(runtime, [script, ...args], {
    stdio: "inherit",
    env,
  });
  // Stopping this command stops the server it runs.
  const signals = ["SIGTERM", "SIGINT", "SIGHUP"];
  const forward = (signal) => child.kill(signal);
  for (const signal of signals) process.on(signal, forward);
  return await new Promise((resolveExit) => {
    child.on("exit", (code) => {
      for (const signal of signals) process.off(signal, forward);
      resolveExit(code ?? 1);
    });
    child.on("error", (error) => {
      cliError("SR0005", `could not start Bun at ${runtime}`, error.message);
      resolveExit(1);
    });
  });
}

function getBinaryName() {
  if (process.platform === "win32") return "swift-rust.exe";
  return "swift-rust";
}

function findBinary() {
  const name = getBinaryName();
  const candidates = [
    join(packageRoot, "native", `${process.platform}-${process.arch}`, name),
    join(packageRoot, "native", name),
    join(packageRoot, "bin", name),
    join(workspaceRoot, "target", "release", name),
    join(workspaceRoot, "target", "debug", name),
  ];
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
}

const nativeBin = findBinary();

if (nativeBin && useNative) {
  const child = spawn(nativeBin, cleanArgs, { stdio: "inherit", env: process.env });
  const code = await new Promise((r) => {
    child.on("exit", (c) => r(c ?? 1));
    child.on("error", (error) => {
      cliError("SR0005", `failed to start native binary ${nativeBin}`, error.message);
      r(1);
    });
  });
  process.exit(code);
}

if (cmd === "dev") {
  for (;;) {
    const code = await runBunScript(join(here, "dev-server.mjs"), process.argv.slice(3), "dev", {
      SWIFT_RUST_SUPERVISED: "1",
    });
    if (code !== RESTART_EXIT_CODE) process.exit(code ?? 1);
    process.stdout.write("\n↻ Restarting dev server…\n\n");
  }
}

if (cmd === "build") {
  const code = await runBunScript(join(here, "build.mjs"), process.argv.slice(3), "build");
  process.exit(code);
}

if (cmd === "start") {
  const args = process.argv.slice(3);
  const flag = args.findIndex((a) => a === "--port" || a === "-p");
  const port = flag !== -1 ? args[flag + 1] : args.find((a) => a.startsWith("--port="))?.slice("--port=".length);
  const server = resolve(process.cwd(), "dist", "server.mjs");
  if (!existsSync(server)) {
    const forVercel = existsSync(resolve(process.cwd(), ".vercel", "output"));
    cliError(
      "SR0001",
      "there is no finished build in dist",
      forVercel ? "the last build was made for Vercel; build it for a server of your own" : "build the site first",
      forVercel ? "swift-rust build --target multivrs" : "swift-rust build",
    );
    process.exit(1);
  }
  if (port !== undefined && !/^\d+$/.test(port)) {
    cliError("SR0001", `${JSON.stringify(port)} is not a port number`, "give a number", "swift-rust start --port 8080");
    process.exit(1);
  }
  const code = await runBunScript(server, [], "start", {
    NODE_ENV: process.env.NODE_ENV || "production",
    ...(port ? { PORT: port } : {}),
  });
  process.exit(code);
}

if (cmd === "upgrade" || cmd === "update") {
  const projectDir = process.cwd();
  const args = process.argv.slice(3);

  if (args.includes("--help") || args.includes("-h")) {
    process.stdout.write(
      `swift-rust upgrade — update swift-rust to the latest release.\n\n` +
        `Usage:\n` +
        `  swift-rust upgrade            update to the latest stable\n` +
        `  swift-rust upgrade <tag>      update to a dist-tag (e.g. canary) or version (e.g. 1.6.0)\n` +
        `  swift-rust upgrade --tag <t>  same, explicit flag\n` +
        `  swift-rust upgrade --yes      don't ask before updating component files\n\n` +
        `Detects your package manager from the lockfile (bun/pnpm/npm/yarn).\n` +
        `The @swift-rust/* packages (font, image, pdf, video, env) update transitively.\n\n` +
        `If the project lists @swift-rust/ui, updating to the latest stable also updates it,\n` +
        `and the components you added. Files you changed are left alone. To update only those,\n` +
        `run \`bunx @swift-rust/ui@latest update\`.\n`,
    );
    process.exit(0);
  }

  // Resolve the target tag/version: a bare arg, or --tag <t>, else "latest".
  let target = "latest";
  const tagIdx = args.indexOf("--tag");
  if (tagIdx !== -1 && args[tagIdx + 1]) target = args[tagIdx + 1];
  else {
    const bare = args.find((a) => !a.startsWith("-"));
    if (bare) target = bare;
  }

  // Detect the package manager from the lockfile in the project.
  const pm =
    existsSync(join(projectDir, "bun.lock")) || existsSync(join(projectDir, "bun.lockb"))
      ? "bun"
      : existsSync(join(projectDir, "pnpm-lock.yaml"))
        ? "pnpm"
        : existsSync(join(projectDir, "yarn.lock"))
          ? "yarn"
          : existsSync(join(projectDir, "package-lock.json"))
            ? "npm"
            : "bun";

  const installedPath = (name) => {
    for (let dir = projectDir; ; dir = dirname(dir)) {
      const path = join(dir, "node_modules", name);
      if (existsSync(join(path, "package.json"))) return path;
      if (dirname(dir) === dir) return null;
    }
  };
  const readInstalledVersion = (name) => {
    try {
      return JSON.parse(readFileSync(join(installedPath(name), "package.json"), "utf8")).version;
    } catch {
      return null;
    }
  };

  if (!existsSync(join(projectDir, "package.json"))) {
    cliError("SR0001", "no package.json in this directory", "run `swift-rust upgrade` inside the project you want to update");
    process.exit(1);
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(projectDir, "package.json"), "utf8"));
  } catch (error) {
    cliError("SR0001", "package.json could not be read", error.message);
    process.exit(1);
  }
  const uiPackage = "@swift-rust/ui";
  const listed = (name) => manifest.dependencies?.[name] ?? manifest.devDependencies?.[name];
  const uiSpec = listed(uiPackage);
  const withUi = target === "latest" && uiSpec && !/^(workspace|link|file|portal):/.test(uiSpec);

  const names = withUi ? ["swift-rust", uiPackage] : ["swift-rust"];
  const before = new Map(names.map((name) => [name, readInstalledVersion(name)]));
  const specs = names.map((name) => `${name}@${target}`);
  const current = before.get("swift-rust");
  process.stdout.write(
    `↻ Upgrading ${specs.join(" and ")} with ${pm}${current ? ` (current: ${current})` : ""}…\n`,
  );

  const runIn = (command, commandArgs) =>
    new Promise((r) => {
      const child = spawn(command, commandArgs, { stdio: "inherit", cwd: projectDir, env: process.env });
      child.on("exit", (c) => r(c ?? 1));
      child.on("error", (e) => {
        cliError("SR0005", `failed to run ${command}`, e.message);
        r(1);
      });
    });

  // For a package listed as "latest", `bun add` keeps the version in the lockfile.
  const command =
    pm === "bun" && target === "latest" && names.every(listed) && names.some((name) => listed(name) === "latest")
      ? ["update", "--latest", ...names]
      : [pm === "npm" ? "install" : "add", ...specs];
  let code = await runIn(pm, command);
  if (code === 0) {
    for (const name of names) {
      const was = before.get(name);
      const now = readInstalledVersion(name);
      if (now && was && now !== was) process.stdout.write(`✓ ${name} ${was} → ${now}\n`);
      else if (now) process.stdout.write(`✓ ${name} on ${now}\n`);
      else process.stdout.write(`✓ ${name} updated — restart your dev server to use it.\n`);
    }
    const uiPath = withUi && installedPath(uiPackage);
    if (uiPath) {
      const yes = args.includes("--yes") || args.includes("-y") ? ["--yes"] : [];
      code = await runIn(process.execPath, [join(uiPath, "dist", "cli.js"), "update", "--skip-install", ...yes]);
    }
  }
  process.exit(code);
}


function isMonorepo() {
  return existsSync(join(workspaceRoot, "Cargo.toml"));
}

function cargoRun() {
  const child = spawn(
    "cargo",
    ["run", "--release", "-p", "swift-rust", "--bin", "swift-rust", "--", cmd, ...rest],
    { stdio: "inherit", cwd: workspaceRoot, env: process.env },
  );
  return new Promise((resolveExit) => {
    child.on("exit", (c) => resolveExit(c ?? 1));
    child.on("error", (error) => {
      cliError("SR0005", "failed to start Cargo", `${error.message}. Install Rust, then run \`cargo build --release -p swift-rust\`.`);
      resolveExit(1);
    });
  });
}

const bin = findBinary();
if (bin) {
  const child = spawn(bin, cleanArgs, { stdio: "inherit", env: process.env });
  const code = await new Promise((r) => {
    child.on("exit", (c) => r(c ?? 1));
    child.on("error", (error) => {
      cliError("SR0005", `failed to start ${bin}`, error.message);
      r(1);
    });
  });
  process.exit(code);
}

if (isMonorepo()) {
  const code = await cargoRun();
  process.exit(code);
}

cliError(
  "SR0009",
  "the swift-rust binary was not found",
  "in a monorepo, build it; in an installed package, reinstall so native/<platform>/ is present",
  "cargo build --release -p swift-rust",
);
process.exit(1);
