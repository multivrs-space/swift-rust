import { afterAll, expect, test } from "bun:test";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { add, update } from "./cli";
import { fingerprint, HISTORY_FILE, type History } from "./history";
import { listsPackage, packageManager, planUpdate, updateArguments } from "./update";

const tmps: string[] = [];
afterAll(() => {
  for (const d of tmps) rmSync(d, { recursive: true, force: true });
});

function project(withSrc: boolean): string {
  const dir = mkdtempSync(join(tmpdir(), "srui-cli-"));
  tmps.push(dir);
  if (withSrc) mkdirSync(join(dir, "src", "app"), { recursive: true });
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({ name: "t", dependencies: { "@swift-rust/ui": "latest" } }),
  );
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify({ compilerOptions: { baseUrl: ".", paths: { "@/*": ["./src/*"] } } }),
  );
  return dir;
}

// Regression guard: detectSrcDir used the file-only pathExists() (readFile),
// which throws on a directory, so it always reported "no src" and wrote to
// top-level lib/ + components/. A src/ project must land under src/.
test("add targets src/ when the project uses a src directory", async () => {
  const dir = project(true);
  await add({ cwd: dir, names: ["button"], yes: true, overwrite: true });
  expect(existsSync(join(dir, "src", "components", "ui", "button.tsx"))).toBe(true);
  expect(existsSync(join(dir, "src", "lib", "utils.ts"))).toBe(true);
  expect(existsSync(join(dir, "components", "ui", "button.tsx"))).toBe(false);
});

test("add targets top-level dirs when there is no src directory", async () => {
  const dir = project(false);
  await add({ cwd: dir, names: ["card"], yes: true, overwrite: true });
  expect(existsSync(join(dir, "components", "ui", "card.tsx"))).toBe(true);
  expect(existsSync(join(dir, "lib", "utils.ts"))).toBe(true);
});

test("add brings the designs and imports them once, after the other imports", async () => {
  const dir = project(true);
  const css = join(dir, "src", "app", "globals.css");
  writeFileSync(css, '@import "tailwindcss";\n\nbody {}\n');
  await add({ cwd: dir, names: ["badge"], yes: true });
  await add({ cwd: dir, names: ["button"], yes: true });
  expect(readFileSync(css, "utf8")).toBe(
    '@import "tailwindcss";\n@import "../components/ui/designs.css";\n\nbody {}\n',
  );
  expect(existsSync(join(dir, "src", "components", "ui", "designs.css"))).toBe(true);
  expect(existsSync(join(dir, "src", "components", "ui", "design.ts"))).toBe(true);
});

test("an app on swift-rust 1.13 gets an import it can read", async () => {
  const dir = project(true);
  const css = join(dir, "src", "app", "globals.css");
  writeFileSync(css, '@import "tailwindcss";\n');
  mkdirSync(join(dir, "node_modules", "swift-rust"), { recursive: true });
  writeFileSync(join(dir, "node_modules/swift-rust/package.json"), '{"version":"1.13.0"}');
  await add({ cwd: dir, names: ["badge"], yes: true });
  expect(readFileSync(css, "utf8")).toContain('@import "./src/components/ui/designs.css";');
});

const REGISTRY = join(import.meta.dir, "..", "registry");
const shipped = (file: string) => readFileSync(join(REGISTRY, "components", file), "utf8");

/** A registry whose history says `text` was once shipped as `file`. */
function registryWith(file: string, text: string): string {
  const dir = mkdtempSync(join(tmpdir(), "srui-registry-"));
  tmps.push(dir);
  cpSync(REGISTRY, dir, { recursive: true });
  const path = join(dir, HISTORY_FILE);
  const history = JSON.parse(readFileSync(path, "utf8")) as History;
  history[file] = { ...history[file], [fingerprint(text)]: "0.0.1" };
  writeFileSync(path, JSON.stringify(history));
  return dir;
}

test("the history holds every file as it ships now", () => {
  const history = JSON.parse(readFileSync(join(REGISTRY, HISTORY_FILE), "utf8")) as History;
  const files = readdirSync(join(REGISTRY, "components")).map((file) => [
    file,
    join(REGISTRY, "components", file),
  ]);
  files.push(["utils.ts", join(REGISTRY, "lib", "utils.ts")]);
  const unknown = files.filter(
    ([file = "", path = ""]) => !history[file]?.[fingerprint(readFileSync(path, "utf8"))],
  );
  expect(unknown.map(([file]) => file)).toEqual([]);
});

test("an update tells old files, changed files and new ones apart", async () => {
  const dir = project(true);
  const uiDir = join(dir, "src", "components", "ui");
  const old = "export const Dialog = 1;\n";
  await add({ cwd: dir, names: ["dialog", "badge", "card"], yes: true });
  writeFileSync(join(uiDir, "dialog.tsx"), old.replace("\n", "\r\n"));
  writeFileSync(join(uiDir, "badge.tsx"), "export const mine = 1;\n");
  rmSync(join(uiDir, "modal.tsx"));
  const plan = await planUpdate({
    registryDir: registryWith("dialog.tsx", old),
    uiDir,
    libDir: join(dir, "src", "lib"),
  });
  const names = (changes: { file: string }[]) => changes.map((change) => change.file);
  expect(plan.components).toEqual(["badge", "card", "dialog"]);
  expect(names(plan.outdated)).toEqual(["dialog.tsx"]);
  expect(names(plan.edited)).toEqual(["badge.tsx"]);
  expect(names(plan.missing)).toEqual(["modal.tsx"]);
});

test("a component from somewhere else is left alone and brings nothing", async () => {
  const dir = project(true);
  const uiDir = join(dir, "src", "components", "ui");
  mkdirSync(uiDir, { recursive: true });
  writeFileSync(join(uiDir, "button.tsx"), "export const theirs = 1;\n");
  await update({ cwd: dir, yes: true, skipInstall: true });
  expect(readdirSync(uiDir)).toEqual(["button.tsx"]);
  expect(readFileSync(join(uiDir, "button.tsx"), "utf8")).toBe("export const theirs = 1;\n");
});

test("update keeps a changed file unless told to overwrite it", async () => {
  const dir = project(true);
  const file = join(dir, "src", "components", "ui", "card.tsx");
  await add({ cwd: dir, names: ["card"], yes: true });
  writeFileSync(file, "export const mine = 1;\n");
  await update({ cwd: dir, yes: true, skipInstall: true });
  expect(readFileSync(file, "utf8")).toBe("export const mine = 1;\n");
  await update({ cwd: dir, yes: true, overwrite: true, skipInstall: true });
  expect(readFileSync(file, "utf8")).toBe(shipped("card.tsx"));
});

const FORMATTED = `'use client'
import { b, type A } from '@/lib/b'
import type * as React from 'react'

export type Size =
  | 'small'
  | 'large'

export const Tag = ({ size, on }: Props) => on ? (
  <b
    title="It's on"
    className={cn('p-2', size)}
  >
    {A}{' '}
    on
  </b>
) : null
export { b, Tag as Label }
`;
const SHIPPED = `"use client";

import * as React from "react";
import { A, b } from "@/lib/b";

export type Size = "small" | "large";

export const Tag = ({ size, on }: Props) =>
  (on ? <b title="It's on" className={cn("p-2", size)}>{A} on</b> : null);
export { Tag as Label, b };
`;

test("a formatter doesn't change a fingerprint, an edit does", () => {
  expect(fingerprint(FORMATTED)).toBe(fingerprint(SHIPPED));
  for (const [from, to] of [
    ["p-2", "p-3"],
    ["on ?", "!on ?"],
    ["@/lib/b", "@/lib/c"],
    ["{ A, b }", "{ A, c }"],
    ["Tag as Label", "Tag as Badge"],
  ] as const) {
    expect(SHIPPED).toContain(from);
    expect(fingerprint(SHIPPED.replace(from, to))).not.toBe(fingerprint(SHIPPED));
  }
  expect(fingerprint("return (a + b) * c;")).not.toBe(fingerprint("return a + b * c;"));
});

test("--overwrite brings the files that the replaced components need", async () => {
  const dir = project(true);
  const uiDir = join(dir, "src", "components", "ui");
  mkdirSync(uiDir, { recursive: true });
  writeFileSync(join(dir, "src", "app", "globals.css"), '@import "tailwindcss";\n');
  writeFileSync(join(uiDir, "button.tsx"), "export const mine = 1;\n");
  await update({ cwd: dir, yes: true, overwrite: true, skipInstall: true });
  expect(readdirSync(uiDir).sort()).toEqual(["button.tsx", "design.ts", "designs.css"]);
  expect(readFileSync(join(dir, "src", "app", "globals.css"), "utf8")).toContain("designs.css");
});

test("bun moves a package listed as latest past its locked version", async () => {
  const dir = project(false);
  const added = ["add", "@swift-rust/ui@latest"];
  expect(await updateArguments("bun", dir)).toEqual(["update", "--latest", "@swift-rust/ui"]);
  expect(await updateArguments("pnpm", dir)).toEqual(added);
  writeFileSync(join(dir, "package.json"), '{"dependencies":{"@swift-rust/ui":"^0.7.1"}}');
  expect(await updateArguments("bun", dir)).toEqual(added);
});

test("only a version from npm is updated, with the project's package manager", async () => {
  const dir = project(false);
  expect(await listsPackage(dir)).toBe(true);
  writeFileSync(join(dir, "pnpm-lock.yaml"), "");
  mkdirSync(join(dir, "apps", "web"), { recursive: true });
  expect(packageManager(join(dir, "apps", "web"))).toBe("pnpm");
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({ devDependencies: { "@swift-rust/ui": "workspace:*" } }),
  );
  expect(await listsPackage(dir)).toBe(false);
});
