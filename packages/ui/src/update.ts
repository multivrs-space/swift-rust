import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { COMPONENTS } from "./components.js";
import { fingerprint, HISTORY_FILE, type History } from "./history.js";

export const PACKAGE_NAME = "@swift-rust/ui";
const DESIGNS_FILE = "designs.css";
const UTILS_FILE = "utils.ts";

export interface FileChange {
  file: string;
  source: string;
  dest: string;
}

export interface UpdatePlan {
  /** Files that still read as they were shipped, and have a newer version. */
  outdated: FileChange[];
  /** Files a newer component needs that the project doesn't have yet. */
  missing: FileChange[];
  /** Files that differ from every version shipped: the project's own work. */
  edited: FileChange[];
  /** How many files already match the newest version. */
  current: number;
  /** The components found in the project. */
  components: string[];
}

type State = "missing" | "current" | "outdated" | "edited";

/** Compares a project's copies with the registry, without writing anything. */
export async function planUpdate(options: {
  registryDir: string;
  uiDir: string;
  libDir: string;
  names?: string[];
  /** Whether edited files will be replaced as well. */
  overwrite?: boolean;
}): Promise<UpdatePlan> {
  const { registryDir, uiDir, libDir, names = [], overwrite = false } = options;
  const history = JSON.parse(await readFile(join(registryDir, HISTORY_FILE), "utf8")) as History;
  const component = (file: string): FileChange => ({
    file,
    source: join(registryDir, "components", file),
    dest: join(uiDir, file),
  });

  const stateOf = async ({ file, source, dest }: FileChange): Promise<State> => {
    if (!existsSync(dest)) return "missing";
    const [ours, theirs] = await Promise.all([readFile(source, "utf8"), readFile(dest, "utf8")]);
    const print = fingerprint(theirs);
    if (print === fingerprint(ours)) return "current";
    return history[file]?.[print] ? "outdated" : "edited";
  };

  const plan: UpdatePlan = { outdated: [], missing: [], edited: [], current: 0, components: [] };
  const seen = new Set<string>();
  const place = (change: FileChange, state: State) => {
    if (seen.has(change.dest)) return;
    seen.add(change.dest);
    if (state === "current") plan.current += 1;
    else plan[state].push(change);
  };

  let shipped = false;
  for (const [name, entry] of Object.entries(COMPONENTS)) {
    const [own, ...shared] = entry.files;
    if (!own || !existsSync(join(uiDir, own))) continue;
    if (names.length > 0 && !names.includes(name)) continue;
    plan.components.push(name);
    const state = await stateOf(component(own));
    place(component(own), state);
    const kept = state === "edited" && !overwrite;
    if (!kept) shipped = true;
    for (const file of shared) {
      const sharedState = await stateOf(component(file));
      if (sharedState === "missing" && kept) continue;
      place(component(file), sharedState);
    }
  }

  if (plan.components.length > 0) {
    const designs = component(DESIGNS_FILE);
    const state = await stateOf(designs);
    if (state !== "missing" || shipped) place(designs, state);
    const utils = {
      file: UTILS_FILE,
      source: join(registryDir, "lib", UTILS_FILE),
      dest: join(libDir, UTILS_FILE),
    };
    const utilsState = await stateOf(utils);
    if (utilsState !== "missing") place(utils, utilsState);
  }
  return plan;
}

function findUp(from: string, path: string): string | null {
  let current = from;
  while (true) {
    const candidate = join(current, path);
    if (existsSync(candidate)) return candidate;
    const parent = dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

export async function installedVersion(projectRoot: string): Promise<string | null> {
  const manifest = findUp(projectRoot, join("node_modules", PACKAGE_NAME, "package.json"));
  if (!manifest) return null;
  return (JSON.parse(await readFile(manifest, "utf8")) as { version?: string }).version ?? null;
}

export function installedCli(projectRoot: string): string | null {
  return findUp(projectRoot, join("node_modules", PACKAGE_NAME, "dist", "cli.js"));
}

const LOCKFILES = [
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["package-lock.json", "npm"],
] as const;

export function packageManager(projectRoot: string): "bun" | "pnpm" | "yarn" | "npm" {
  let current = projectRoot;
  while (true) {
    for (const [file, name] of LOCKFILES) if (existsSync(join(current, file))) return name;
    const parent = dirname(current);
    if (parent === current) return "bun";
    current = parent;
  }
}

/** The version of the package that package.json asks for. */
async function listedVersion(projectRoot: string): Promise<string | undefined> {
  const manifest = join(projectRoot, "package.json");
  if (!existsSync(manifest)) return undefined;
  const pkg = JSON.parse(await readFile(manifest, "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  return pkg.dependencies?.[PACKAGE_NAME] ?? pkg.devDependencies?.[PACKAGE_NAME];
}

/** The arguments that bring the package to its newest version. */
export async function updateArguments(manager: string, projectRoot: string): Promise<string[]> {
  // For a package listed as "latest", `bun add` keeps the version in the lockfile.
  if (manager === "bun" && (await listedVersion(projectRoot)) === "latest") {
    return ["update", "--latest", PACKAGE_NAME];
  }
  return [manager === "npm" ? "install" : "add", `${PACKAGE_NAME}@latest`];
}

/** Whether package.json lists the package with a version from npm, not a local copy. */
export async function listsPackage(projectRoot: string): Promise<boolean> {
  const spec = await listedVersion(projectRoot);
  return spec !== undefined && !/^(workspace|link|file|portal):/.test(spec);
}

export function run(command: string, args: string[], cwd: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: "inherit" });
    child.on("exit", (code) => resolve(code ?? 1));
    child.on("error", reject);
  });
}
