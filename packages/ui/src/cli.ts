#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "@clack/prompts";
import pc from "picocolors";
import { COMPONENTS } from "./components.js";
import {
  type FileChange,
  installedCli,
  installedVersion,
  listsPackage,
  PACKAGE_NAME,
  packageManager,
  planUpdate,
  run,
  updateArguments,
} from "./update.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PACKAGE_ROOT = join(__dirname, "..");
const REGISTRY_DIR = join(PACKAGE_ROOT, "registry");

const UTILS_FILE = join(REGISTRY_DIR, "lib", "utils.ts");

const HELP = `
${pc.bold("swift-rust-ui")} ${pc.dim("— add UI components to your project")}

${pc.bold("Usage")}
  ${pc.cyan("swift-rust-ui add [components...] [options]")}
  ${pc.cyan("swift-rust-ui update [components...] [options]")}
  ${pc.cyan("swift-rust-ui init [options]")}
  ${pc.cyan("swift-rust-ui list")}

${pc.bold("Commands")}
  ${pc.yellow("add")}       Add one or more components to your project
  ${pc.yellow("update")}    Update the package and the components you added
  ${pc.yellow("init")}      Initialize the UI registry in your project
  ${pc.yellow("list")}      List all available components
  ${pc.yellow("help")}      Show this help

${pc.bold("Options for add")}
  ${pc.yellow("--all")}                   Add all components
  ${pc.yellow("--dir <path>")}            Target directory (default: "components/ui")
  ${pc.yellow("--yes, -y")}               Skip confirmation prompts
  ${pc.yellow("--overwrite")}             Overwrite existing files

${pc.bold("Options for update")}
  ${pc.yellow("--dir <path>")}            Where your components are (default: "components/ui")
  ${pc.yellow("--yes, -y")}               Skip confirmation prompts
  ${pc.yellow("--overwrite")}             Also replace the files you changed
  ${pc.yellow("--skip-install")}          Leave the package as it is, update only the components

${pc.bold("Options for init")}
  ${pc.yellow("--dir <path>")}            Target directory (default: "lib")
  ${pc.yellow("--yes, -y")}               Skip confirmation prompts

${pc.bold("Examples")}
  ${pc.cyan("swift-rust-ui init")}
  ${pc.cyan("swift-rust-ui add button card input")}
  ${pc.cyan("swift-rust-ui add --all")}
  ${pc.cyan("swift-rust-ui add dialog --dir src/components/ui")}
  ${pc.cyan("swift-rust-ui update")}
  ${pc.cyan("swift-rust-ui update button dialog")}
`;

async function pathExists(path: string): Promise<boolean> {
  try {
    await readFile(path);
    return true;
  } catch {
    return false;
  }
}

async function findProjectRoot(cwd: string): Promise<string> {
  let current = cwd;
  const root = resolve("/");
  while (current !== root) {
    const pkgPath = join(current, "package.json");
    if (await pathExists(pkgPath)) {
      try {
        const pkgRaw = await readFile(pkgPath, "utf8");
        const pkg = JSON.parse(pkgRaw) as { dependencies?: Record<string, string> };
        if (pkg.dependencies?.["swift-rust"] || pkg.dependencies?.["@swift-rust/ui"]) {
          return current;
        }
      } catch {
        // ignore
      }
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return cwd;
}

interface PackageJson {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

async function readPackageJson(dir: string): Promise<PackageJson> {
  const path = join(dir, "package.json");
  const raw = await readFile(path, "utf8");
  return JSON.parse(raw) as PackageJson;
}

async function writePackageJson(dir: string, pkg: PackageJson): Promise<void> {
  const path = join(dir, "package.json");
  await writeFile(path, `${JSON.stringify(pkg, null, 2)}\n`);
}

async function ensureDependencies(
  projectRoot: string,
  deps: string[],
): Promise<{ added: string[]; alreadyPresent: string[] }> {
  const pkg = await readPackageJson(projectRoot);
  const existing = new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ]);
  const toAdd = deps.filter((d) => !existing.has(d));
  if (toAdd.length === 0) {
    return { added: [], alreadyPresent: deps };
  }
  pkg.dependencies = pkg.dependencies ?? {};
  for (const dep of toAdd) {
    pkg.dependencies[dep] = "latest";
  }
  await writePackageJson(projectRoot, pkg);
  return { added: toAdd, alreadyPresent: deps.filter((d) => existing.has(d)) };
}

async function dirExists(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

// Projects scaffolded with a src/ directory keep app code under src/. Detect it
// so `init`/`add` default to src/lib and src/components/ui (like shadcn), instead
// of writing top-level lib/ and components/ next to src/. (pathExists uses
// readFile, which throws on a directory — so this needs a stat-based check.)
async function detectSrcDir(projectRoot: string): Promise<boolean> {
  return (
    (await dirExists(join(projectRoot, "src", "app"))) ||
    (await dirExists(join(projectRoot, "src")))
  );
}
const defaultLibDir = (srcDir: boolean): string => (srcDir ? "src/lib" : "lib");
const defaultUiDir = (srcDir: boolean): string => (srcDir ? "src/components/ui" : "components/ui");

async function detectImportAlias(projectRoot: string): Promise<string> {
  const tsconfigPath = join(projectRoot, "tsconfig.json");
  if (!(await pathExists(tsconfigPath))) return "@/*";
  try {
    const raw = await readFile(tsconfigPath, "utf8");
    const json = JSON.parse(raw) as {
      compilerOptions?: { paths?: Record<string, string[]> };
    };
    const paths = json.compilerOptions?.paths ?? {};
    for (const key of Object.keys(paths)) {
      if (
        key.endsWith("/*") &&
        paths[key]?.some((p) => p.endsWith("/*") || p.endsWith("/src/*") || p.endsWith("*"))
      ) {
        return key;
      }
    }
  } catch {
    // ignore
  }
  return "@/*";
}

async function ensureTsconfigPath(
  projectRoot: string,
  alias: string,
  srcDir: boolean,
): Promise<void> {
  const tsconfigPath = join(projectRoot, "tsconfig.json");
  if (!(await pathExists(tsconfigPath))) return;
  const raw = await readFile(tsconfigPath, "utf8");
  const json = JSON.parse(raw) as {
    compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
  };
  const current = json.compilerOptions ?? {};
  const paths = current.paths ?? {};
  if (!paths[alias]) {
    paths[alias] = srcDir ? ["./src/*"] : ["./*"];
    current.paths = paths;
    json.compilerOptions = current;
    await writeFile(tsconfigPath, `${JSON.stringify(json, null, 2)}\n`);
  }
}

async function copyFile(
  src: string,
  dest: string,
  overwrite: boolean,
): Promise<"created" | "skipped" | "overwritten"> {
  if (await pathExists(dest)) {
    if (!overwrite) return "skipped";
  }
  await mkdir(dirname(dest), { recursive: true });
  const content = await readFile(src, "utf8");
  await writeFile(dest, content);
  return overwrite ? "overwritten" : "created";
}

async function installComponent(
  projectRoot: string,
  name: string,
  targetDir: string,
  overwrite: boolean,
): Promise<{ status: string; files: string[] }> {
  const entry = COMPONENTS[name];
  if (!entry) throw new Error(`Unknown component: ${name}`);
  const files: string[] = [];
  for (const file of entry.files) {
    const src = join(REGISTRY_DIR, "components", file);
    const dest = join(projectRoot, targetDir, file);
    const result = await copyFile(src, dest, overwrite);
    files.push(`${result === "skipped" ? pc.yellow("~") : pc.green("+")} ${file}`);
  }
  return { status: "added", files };
}

/** Before 1.14, swift-rust read a stylesheet's imports from the project root. */
async function importsFromProjectRoot(projectRoot: string): Promise<boolean> {
  const manifest = join(projectRoot, "node_modules", "swift-rust", "package.json");
  if (!(await pathExists(manifest))) return false;
  const { version = "" } = JSON.parse(await readFile(manifest, "utf8")) as { version?: string };
  const [major = 0, minor = 0] = version.split(".").map(Number);
  return major < 1 || (major === 1 && minor < 14);
}

const DESIGNS_FILE = "designs.css";
const STYLESHEETS = [
  "src/app/globals.css",
  "app/globals.css",
  "src/styles/globals.css",
  "styles/globals.css",
];

/** Copies the design classes and imports them from the app's stylesheet. */
async function installDesigns(
  projectRoot: string,
  targetDir: string,
  overwrite: boolean,
): Promise<string> {
  const dest = join(projectRoot, targetDir, DESIGNS_FILE);
  const result = await copyFile(join(REGISTRY_DIR, "components", DESIGNS_FILE), dest, overwrite);
  const line = `${result === "skipped" ? pc.yellow("~") : pc.green("+")} ${DESIGNS_FILE}`;
  for (const file of STYLESHEETS) {
    const stylesheet = join(projectRoot, file);
    if (!(await pathExists(stylesheet))) continue;
    const css = await readFile(stylesheet, "utf8");
    if (css.includes(DESIGNS_FILE)) return line;
    const base = (await importsFromProjectRoot(projectRoot)) ? projectRoot : dirname(stylesheet);
    const path = relative(base, dest).split(sep).join("/");
    const rule = `@import "${path.startsWith(".") ? path : `./${path}`}";`;
    const imports = [...css.matchAll(/^@import [^;]+;/gm)];
    const last = imports.at(-1);
    const at = last ? last.index + last[0].length : 0;
    await writeFile(
      stylesheet,
      last ? `${css.slice(0, at)}\n${rule}${css.slice(at)}` : `${rule}\n\n${css}`,
    );
    return `${line}\n${pc.green("+")} ${file} now imports it`;
  }
  return `${line}\n${pc.yellow("!")} Import ${join(targetDir, DESIGNS_FILE)} in your stylesheet.`;
}

async function installUtils(
  projectRoot: string,
  targetDir: string,
  overwrite: boolean,
): Promise<string> {
  const dest = join(projectRoot, targetDir, "utils.ts");
  const result = await copyFile(UTILS_FILE, dest, overwrite);
  return `${result === "skipped" ? pc.yellow("~") : pc.green("+")} ${join(targetDir, "utils.ts")}`;
}

export async function init(
  options: { cwd?: string; dir?: string; yes?: boolean; overwrite?: boolean } = {},
): Promise<void> {
  return runInit(options.cwd ?? process.cwd(), {
    dir: options.dir,
    yes: options.yes,
    overwrite: options.overwrite,
  });
}

export async function add(options: {
  cwd?: string;
  names?: string[];
  all?: boolean;
  targetDir?: string;
  yes?: boolean;
  overwrite?: boolean;
}): Promise<void> {
  return runAddInternal(options.cwd ?? process.cwd(), options.names ?? [], {
    all: options.all,
    dir: options.targetDir,
    yes: options.yes,
    overwrite: options.overwrite,
  });
}

export async function update(
  options: {
    cwd?: string;
    names?: string[];
    targetDir?: string;
    yes?: boolean;
    overwrite?: boolean;
    skipInstall?: boolean;
  } = {},
): Promise<void> {
  return runUpdate(options.cwd ?? process.cwd(), options.names ?? [], {
    dir: options.targetDir,
    yes: options.yes,
    overwrite: options.overwrite,
    skipInstall: options.skipInstall,
  });
}

export async function list(): Promise<void> {
  return runList();
}

async function runInit(
  cwd: string,
  options: { dir?: string; yes?: boolean; overwrite?: boolean },
): Promise<void> {
  const projectRoot = await findProjectRoot(cwd);
  p.log.info(`Project root: ${pc.cyan(projectRoot)}`);

  const alias = await detectImportAlias(projectRoot);
  const srcDir = (await detectSrcDir(projectRoot)) || alias.includes("src");
  const targetDir = options.dir ?? defaultLibDir(srcDir);

  const utilsDest = join(targetDir, "utils.ts");
  const overwrite = options.overwrite === true;
  const yes = options.yes === true;

  if (!yes) {
    const proceed = await p.confirm({
      message: `Install ${pc.cyan(utilsDest)} to ${pc.cyan(join(projectRoot, utilsDest))}?`,
      initialValue: true,
    });
    if (p.isCancel(proceed) || !proceed) {
      p.cancel("Aborted.");
      process.exit(1);
    }
  }

  const spinner = p.spinner();
  spinner.start("Installing utilities");
  const result = await installUtils(projectRoot, targetDir, overwrite);
  await ensureDependencies(projectRoot, ["clsx", "tailwind-merge"]);
  await ensureTsconfigPath(projectRoot, alias, srcDir);
  spinner.stop("Installed utilities");

  p.log.success(result);
  p.log.info(pc.dim("Dependencies added: clsx, tailwind-merge"));
  p.outro(
    `${pc.green("Done!")} Now run ${pc.cyan("swift-rust-ui add <component>")} to add components.`,
  );
}

async function runAddInternal(
  cwd: string,
  names: string[],
  options: { all?: boolean; dir?: string; yes?: boolean; overwrite?: boolean },
): Promise<void> {
  const projectRoot = await findProjectRoot(cwd);
  p.log.info(`Project root: ${pc.cyan(projectRoot)}`);

  const srcDir = await detectSrcDir(projectRoot);
  const targetDir = options.dir ?? defaultUiDir(srcDir);
  const libDir = defaultLibDir(srcDir);
  const overwrite = options.overwrite === true;
  const yes = options.yes === true;

  let namesToAdd = names;
  if (options.all) {
    namesToAdd = Object.keys(COMPONENTS);
  }

  if (namesToAdd.length === 0) {
    if (yes) {
      p.log.error("No components specified. Use --all or pass component names.");
      process.exit(1);
    }
    const selected = await p.multiselect({
      message: "Which components would you like to add?",
      options: Object.keys(COMPONENTS).map((name) => ({
        value: name,
        label: name,
      })),
      required: true,
    });
    if (p.isCancel(selected) || !Array.isArray(selected) || selected.length === 0) {
      p.cancel("Aborted.");
      process.exit(1);
    }
    namesToAdd = selected as string[];
  }

  const invalid = namesToAdd.filter((n) => !COMPONENTS[n]);
  if (invalid.length > 0) {
    p.log.error(`Unknown component${invalid.length > 1 ? "s" : ""}: ${invalid.join(", ")}`);
    p.log.info(`Run ${pc.cyan("swift-rust-ui list")} to see all available components.`);
    process.exit(1);
  }

  if (!yes) {
    const proceed = await p.confirm({
      message: `Add ${pc.cyan(namesToAdd.join(", "))} to ${pc.cyan(join(projectRoot, targetDir))}?`,
      initialValue: true,
    });
    if (p.isCancel(proceed) || !proceed) {
      p.cancel("Aborted.");
      process.exit(1);
    }
  }

  const hasUtils = await pathExists(join(projectRoot, libDir, "utils.ts"));
  if (!hasUtils && !yes) {
    const runInitPrompt = await p.confirm({
      message: `${pc.yellow(`${libDir}/utils.ts`)} is missing. Run ${pc.cyan("swift-rust-ui init")} first?`,
      initialValue: true,
    });
    if (!p.isCancel(runInitPrompt) && runInitPrompt) {
      await runInit(cwd, { dir: libDir, yes: true });
    }
  } else if (!hasUtils) {
    await runInit(cwd, { dir: libDir, yes: true });
  }

  const spinner = p.spinner();
  spinner.start(`Adding ${namesToAdd.length} component${namesToAdd.length > 1 ? "s" : ""}`);

  const results: string[] = [];
  for (const name of namesToAdd) {
    try {
      const { files } = await installComponent(projectRoot, name, targetDir, overwrite);
      results.push(...files);
    } catch (err) {
      p.log.error(`Failed to add ${name}: ${(err as Error).message}`);
    }
  }

  results.push(await installDesigns(projectRoot, targetDir, overwrite));

  spinner.stop(`Added ${namesToAdd.length} component${namesToAdd.length > 1 ? "s" : ""}`);
  p.log.message(results.join("\n"));
  p.outro(`${pc.green("Done!")} Components are ready in ${pc.cyan(targetDir)}.`);
}

interface UpdateOptions {
  dir?: string;
  yes?: boolean;
  overwrite?: boolean;
  skipInstall?: boolean;
}

/** Installs the newest package and lets it update the components, as this copy only has its own. */
async function updatePackage(
  projectRoot: string,
  names: string[],
  options: UpdateOptions,
): Promise<boolean> {
  if (!(await listsPackage(projectRoot))) return false;
  const manager = packageManager(projectRoot);
  const before = await installedVersion(projectRoot);
  p.log.step(`Updating ${pc.cyan(PACKAGE_NAME)} with ${manager}`);
  const code = await run(manager, await updateArguments(manager, projectRoot), projectRoot);
  if (code !== 0) throw new Error(`${manager} could not update ${PACKAGE_NAME}.`);
  const after = await installedVersion(projectRoot);
  p.log.success(
    before && before !== after
      ? `${PACKAGE_NAME} ${before} → ${after}`
      : `${PACKAGE_NAME} is on ${after}`,
  );
  const cli = installedCli(projectRoot);
  if (!cli) return false;
  const args = [cli, "update", ...names, "--skip-install"];
  if (options.dir) args.push("--dir", options.dir);
  if (options.yes) args.push("--yes");
  if (options.overwrite) args.push("--overwrite");
  const result = await run(process.execPath, args, projectRoot);
  if (result !== 0) process.exit(result);
  return true;
}

async function runUpdate(cwd: string, names: string[], options: UpdateOptions): Promise<void> {
  const projectRoot = await findProjectRoot(cwd);
  const srcDir = await detectSrcDir(projectRoot);
  const targetDir = options.dir ?? defaultUiDir(srcDir);
  const uiDir = resolve(projectRoot, targetDir);

  const unknown = names.filter((name) => !COMPONENTS[name]);
  if (unknown.length > 0 && options.skipInstall) {
    throw new Error(`Unknown component${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}`);
  }

  if (!options.skipInstall && (await updatePackage(projectRoot, names, options))) return;
  if (unknown.length > 0) {
    throw new Error(`Unknown component${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}`);
  }

  const plan = await planUpdate({
    registryDir: REGISTRY_DIR,
    uiDir,
    libDir: join(projectRoot, defaultLibDir(srcDir)),
    names,
    overwrite: options.overwrite,
  });
  const absent = names.filter((name) => !plan.components.includes(name));
  if (absent.length > 0) {
    p.log.warn(
      `Not in ${targetDir}: ${absent.join(", ")}. Add with ${pc.cyan("swift-rust-ui add")}.`,
    );
  }
  if (plan.components.length === 0) {
    const button = join(uiDir, "button.jsx");
    p.outro(
      (await pathExists(button))
        ? "JavaScript copies of the components can't be updated. Add them again to replace them."
        : `No components to update in ${pc.cyan(targetDir)}.`,
    );
    return;
  }

  const show = (change: FileChange) => relative(projectRoot, change.dest).split(sep).join("/");
  const lines = (mark: string, changes: FileChange[]) =>
    changes.map((change) => `${mark} ${show(change)}`);
  const replaced = options.overwrite ? [...plan.outdated, ...plan.edited] : plan.outdated;
  const writes = [...replaced, ...plan.missing];

  if (plan.edited.length > 0 && !options.overwrite) {
    p.log.warn(
      `You changed these, so they stay as they are:\n${lines(pc.yellow("~"), plan.edited).join("\n")}\n${pc.dim("--overwrite replaces them with the newest version.")}`,
    );
  }
  if (writes.length === 0) {
    p.outro(plan.edited.length > 0 ? "Nothing else to update." : "Everything is up to date.");
    return;
  }

  p.log.message(
    [...lines(pc.cyan("↑"), replaced), ...lines(pc.green("+"), plan.missing)].join("\n"),
  );
  const count = `${writes.length} file${writes.length > 1 ? "s" : ""}`;
  if (!options.yes) {
    if (!process.stdin.isTTY) {
      p.outro(`${count} can be updated. Run again with ${pc.cyan("--yes")} to write them.`);
      return;
    }
    const proceed = await p.confirm({ message: `Update ${count}?`, initialValue: true });
    if (p.isCancel(proceed) || !proceed) {
      p.cancel("No component files were changed.");
      return;
    }
  }

  for (const change of writes) await copyFile(change.source, change.dest, true);
  if (writes.some((change) => change.file === DESIGNS_FILE)) {
    await installDesigns(projectRoot, targetDir, false);
  }
  p.outro(`${pc.green("Done!")} Updated ${count}.`);
}

async function runList(): Promise<void> {
  const names = Object.keys(COMPONENTS).sort();
  p.log.message(`${pc.bold(pc.cyan(`${names.length} components available:`))}\n`);
  p.log.message(names.map((name) => pc.cyan(name)).join(", "));
}

function parseArgs(args: string[]): Record<string, string | boolean | string[]> {
  const flags: Record<string, string | boolean | string[]> = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === undefined) continue;
    if (a === "--all") flags.all = true;
    else if (a === "--yes" || a === "-y") flags.yes = true;
    else if (a === "--overwrite") flags.overwrite = true;
    else if (a === "--skip-install") flags.skipInstall = true;
    else if (a === "--dir") {
      const next = args[++i];
      if (next !== undefined) flags.dir = next;
    } else if (a === "--help" || a === "-h") flags.help = true;
    else if (!a.startsWith("-")) {
      const arr = (flags._ as string[]) ?? [];
      arr.push(a);
      flags._ = arr;
    }
  }
  return flags;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    console.log(HELP);
    process.exit(args.length === 0 ? 1 : 0);
  }

  const command = args[0];
  const flags = parseArgs(args.slice(1));

  p.intro(pc.bgCyan(pc.black(" swift-rust ui ")));

  try {
    if (command === "add") {
      const names = (flags._ as string[]) ?? [];
      await runAddInternal(process.cwd(), names, {
        all: flags.all === true,
        dir: typeof flags.dir === "string" ? flags.dir : undefined,
        yes: flags.yes === true,
        overwrite: flags.overwrite === true,
      });
    } else if (command === "update" || command === "upgrade") {
      await runUpdate(process.cwd(), (flags._ as string[]) ?? [], {
        dir: typeof flags.dir === "string" ? flags.dir : undefined,
        yes: flags.yes === true,
        overwrite: flags.overwrite === true,
        skipInstall: flags.skipInstall === true,
      });
    } else if (command === "init") {
      await runInit(process.cwd(), {
        dir: typeof flags.dir === "string" ? flags.dir : undefined,
        yes: flags.yes === true,
        overwrite: flags.overwrite === true,
      });
    } else if (command === "list") {
      await runList();
    } else if (command === "help") {
      console.log(HELP);
    } else {
      p.log.error(`Unknown command: ${command}`);
      console.log(HELP);
      process.exit(1);
    }
  } catch (err) {
    p.log.error((err as Error).message);
    process.exit(1);
  }
}

/** `import.meta.main` is missing before Node 24.2. */
function isEntryPoint(): boolean {
  if (import.meta.main !== undefined) return import.meta.main;
  return process.argv[1] !== undefined && realpathSync(process.argv[1]) === __filename;
}

if (isEntryPoint()) {
  main().catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}
