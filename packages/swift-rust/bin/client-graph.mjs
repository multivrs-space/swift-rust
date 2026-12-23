// The client graph: every "use client" module an app can hydrate, built in one
// Bun.build with code splitting so all islands share one React and one copy of
// every module they import. Used by the dev server (in memory) and by
// `swift-rust build` (written under static/_swift-rust/client/<build>/).
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { isAbsoluteBuildPath, isLocalBuildSpecifier } from "./runtime/path-specifier.mjs";

const RUNTIME_DIR = join(dirname(fileURLToPath(import.meta.url)), "runtime");
export const ISLAND_SSR_PATH = join(RUNTIME_DIR, "island-ssr.mjs");
export const CLIENT_RUNTIME_PATH = join(RUNTIME_DIR, "client-runtime.mjs");
export const CLIENT_URL_PREFIX = "/_swift-rust/client/";

const SOURCE_EXTS = [".tsx", ".ts", ".jsx", ".js", ".mjs"];
const SKIP_DIRS = new Set(["node_modules", "dist", "out", "coverage", "public", "test-results"]);
const NEVER_CLIENT = /^(?:node:|bun:|react(?:-dom)?(?:\/|$)|scheduler(?:\/|$)|swift-rust(?:\/|$)|@swift-rust\/)/;
const REACT_SPECIFIER = /^(?:react|react-dom|scheduler)(?:\/.*)?$/;

const toPosix = (p) => p.split(sep).join("/");

/** The directive prologue of a module (`"use client"`, `"use strict"`, …). */
export function readDirectives(src) {
  const found = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const ch = src[i];
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === ";" || ch === "﻿") {
      i++;
    } else if (src.startsWith("//", i) || (i === 0 && src.startsWith("#!"))) {
      const end = src.indexOf("\n", i);
      i = end === -1 ? n : end + 1;
    } else if (src.startsWith("/*", i)) {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? n : end + 2;
    } else if (ch === '"' || ch === "'") {
      const end = src.indexOf(ch, i + 1);
      if (end === -1) break;
      const value = src.slice(i + 1, end);
      if (!/^use [a-z]+$/.test(value)) break;
      found.push(value);
      i = end + 1;
    } else {
      break;
    }
  }
  return found;
}

const directiveCache = new Map();
export function isClientModule(file) {
  if (!file || file.includes(`${sep}.__sr_`) || /(^|[\\/])\.__sr_/.test(file)) return false;
  let mtime = 0;
  try {
    mtime = statSync(file).mtimeMs;
  } catch {
    return false;
  }
  const cached = directiveCache.get(file);
  if (cached && cached.mtime === mtime) return cached.value;
  let value = false;
  try {
    value = readDirectives(readFileSync(file, "utf8").slice(0, 16384)).includes("use client");
  } catch {}
  directiveCache.set(file, { mtime, value });
  return value;
}

/** Every "use client" module in the project's own source. */
export function scanClientModules(cwd) {
  const out = new Set();
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full);
      } else if (entry.isFile() && SOURCE_EXTS.includes(extname(entry.name)) && !entry.name.endsWith(".d.ts")) {
        if (isClientModule(full)) out.add(full);
      }
    }
  };
  walk(cwd);
  return out;
}

export function islandId(abs, cwd) {
  return toPosix(relative(cwd, abs));
}

export function resolveLocalSpecifier(spec, importer, cwd) {
  let base;
  if (spec.startsWith("@/")) base = resolve(cwd, "src", spec.slice(2));
  else if (isAbsoluteBuildPath(spec)) base = spec;
  else if (spec.startsWith(".")) base = resolve(dirname(importer || cwd), spec);
  else return null;
  const candidates = [base, ...SOURCE_EXTS.map((e) => base + e), ...SOURCE_EXTS.map((e) => join(base, `index${e}`))];
  for (const c of candidates) {
    try {
      if (statSync(c).isFile()) return c;
    } catch {}
  }
  return null;
}

const bareCache = new Map();
export function resolveBareSpecifier(spec, importer) {
  if (NEVER_CLIENT.test(spec) || typeof Bun === "undefined") return null;
  const dir = dirname(importer);
  const key = `${dir}\0${spec}`;
  if (bareCache.has(key)) return bareCache.get(key);
  let abs = null;
  try {
    abs = Bun.resolveSync(spec, dir);
    if (!isAbsoluteBuildPath(abs) || !SOURCE_EXTS.includes(extname(abs))) abs = null;
  } catch {}
  bareCache.set(key, abs);
  return abs;
}

function loaderFor(file) {
  const ext = extname(file);
  if (ext === ".ts") return "ts";
  if (ext === ".tsx") return "tsx";
  return "jsx";
}

function regexExports(src) {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  const names = new Set();
  let hasDefault = /\bexport\s+default\b/.test(code);
  for (const m of code.matchAll(/\bexport\s+(?:async\s+)?(?:function\*?|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of code.matchAll(/\bexport\s*\{([^}]*)\}/g)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name === "default") hasDefault = true;
      else if (name) names.add(name);
    }
  }
  return { names, hasDefault };
}

/** The names a module exports itself, without those of `export * from`. */
function ownExports(file) {
  const names = new Set();
  let hasDefault = false;
  let src = "";
  try {
    src = readFileSync(file, "utf8");
  } catch {
    return { names, hasDefault, src };
  }
  try {
    const scanned = new Bun.Transpiler({ loader: loaderFor(file) }).scan(src);
    for (const name of scanned.exports) {
      if (name === "default") hasDefault = true;
      else names.add(name);
    }
  } catch {
    const fallback = regexExports(src);
    hasDefault = fallback.hasDefault;
    for (const name of fallback.names) names.add(name);
  }
  return { names, hasDefault, src };
}

/** Export names of a module, following `export * from` re-exports. */
export function moduleExports(file, seen = new Set()) {
  if (seen.has(file)) return { names: new Set(), hasDefault: false };
  seen.add(file);
  const { names, hasDefault, src } = ownExports(file);
  for (const m of src.matchAll(/\bexport\s*\*\s*from\s*["']([^"']+)["']/g)) {
    let target = null;
    if (m[1].startsWith(".")) target = resolveLocalSpecifier(m[1], file, dirname(file));
    else target = resolveBareSpecifier(m[1], file);
    if (target) for (const name of moduleExports(target, seen).names) names.add(name);
  }
  return { names, hasDefault };
}

const NAME = "[A-Za-z_$][\\w$]*";
const IMPORT_FROM = new RegExp(
  `^import (?:(${NAME})(?:, )?)?(?:\\* as (${NAME})|\\{([^}]*)\\})? ?from "([^"\\n]+)"`,
  "gm",
);
const EXPORT_FROM = new RegExp(`^export (?:\\*(?: as (${NAME}))?|\\{([^}]*)\\}) from "([^"\\n]+)"`, "gm");
const EXPORT_LIST = /^export \{([^}]*)\};?$/gm;
const EXPORT_DEFAULT = new RegExp(`^export default (${NAME});$`, "m");

/** A module's source as Bun prints it: a statement per line, without comments or type-only imports. */
function printedSource(file) {
  return new Bun.Transpiler({ loader: loaderFor(file) }).transformSync(readFileSync(file, "utf8"));
}

/** `A, B as C` as `[["A", "A"], ["B", "C"]]`. */
function namePairs(list) {
  return list
    .split(",")
    .map((part) => part.trim().split(/\s+as\s+/))
    .filter(([name]) => name)
    .map(([name, as]) => [name, as ?? name]);
}

const reexportCache = new Map();

/** What a module passes on from others: `named` by export name, and the sources of `export *`. */
function readReexports(file) {
  let mtime = 0;
  try {
    mtime = statSync(file).mtimeMs;
  } catch {
    return null;
  }
  const cached = reexportCache.get(file);
  if (cached?.mtime === mtime) return cached.value;
  let value = null;
  try {
    const src = readFileSync(file, "utf8");
    const passesOn = /\bexport\s*(?:[*{]|default\b)/.test(src) && /\bfrom\s*["']/.test(src);
    if (passesOn) value = parseReexports(printedSource(file), file);
  } catch {}
  reexportCache.set(file, { mtime, value });
  return value;
}

function parseReexports(code, file) {
  const named = new Map();
  const stars = [];
  for (const [, namespace, list, source] of code.matchAll(EXPORT_FROM)) {
    if (namespace) named.set(namespace, { source, name: "*" });
    else if (list === undefined) stars.push(source);
    else for (const [name, as] of namePairs(list)) named.set(as, { source, name });
  }
  const imported = new Map();
  for (const [, main, namespace, list, source] of code.matchAll(IMPORT_FROM)) {
    if (main) imported.set(main, { source, name: "default" });
    if (namespace) imported.set(namespace, { source, name: "*" });
    for (const [name, as] of namePairs(list ?? "")) imported.set(as, { source, name });
  }
  for (const [, list] of code.matchAll(EXPORT_LIST)) {
    for (const [local, as] of namePairs(list)) if (imported.has(local)) named.set(as, imported.get(local));
  }
  const main = EXPORT_DEFAULT.exec(code)?.[1];
  if (main && imported.has(main)) named.set("default", imported.get(main));
  if (!named.size && !stars.length) return null;
  return { named, stars, own: stars.length ? ownExports(file).names : new Set() };
}

const installedOrigins = new Map();

/**
 * The exports of a module that come from a "use client" module, through any
 * number of re-exports: export name → `{ abs, name }`, where `name` is what
 * that client module calls it, or `*` for all of it. Empty for a module that
 * passes on none. Installed packages are looked at once.
 */
export function clientReexports(file, cwd) {
  const found = new Map();
  const visiting = new Set();
  const trace = (module) => {
    const known = installedOrigins.get(module) ?? found.get(module);
    if (known) return known;
    const origins = new Map();
    if (visiting.has(module) || isClientModule(module)) return origins;
    const reexports = readReexports(module);
    if (reexports) {
      visiting.add(module);
      const targets = new Map();
      const locate = (source) => {
        if (!targets.has(source)) {
          targets.set(
            source,
            isLocalBuildSpecifier(source)
              ? resolveLocalSpecifier(source, module, cwd)
              : resolveBareSpecifier(source, module),
          );
        }
        return targets.get(source);
      };
      for (const source of reexports.stars) {
        const target = locate(source);
        if (!target) continue;
        const passed = isClientModule(target)
          ? [...moduleExports(target).names].map((name) => [name, { abs: target, name }])
          : trace(target);
        for (const [name, origin] of passed) {
          if (name !== "default" && !reexports.own.has(name) && !origins.has(name)) origins.set(name, origin);
        }
      }
      for (const [as, { source, name }] of reexports.named) {
        const target = locate(source);
        if (!target) continue;
        const origin = isClientModule(target) ? { abs: target, name } : trace(target).get(name);
        if (origin) origins.set(as, origin);
      }
      visiting.delete(module);
    }
    found.set(module, origins);
    return origins;
  };
  const origins = trace(file);
  if (file.includes(`${sep}node_modules${sep}`)) installedOrigins.set(file, origins);
  return origins;
}

/** The names a module takes from `source`; `all` when it can take any of them. */
function namesTakenFrom(file, source) {
  const names = new Set();
  let code;
  try {
    code = printedSource(file);
  } catch {
    return { names, all: true };
  }
  let all = false;
  for (const [, main, namespace, list, from] of code.matchAll(IMPORT_FROM)) {
    if (from !== source) continue;
    if (namespace) all = true;
    if (main) names.add("default");
    for (const [name] of namePairs(list ?? "")) names.add(name);
  }
  for (const [, namespace, list, from] of code.matchAll(EXPORT_FROM)) {
    if (from !== source) continue;
    if (namespace || list === undefined) all = true;
    for (const [name] of namePairs(list ?? "")) names.add(name);
  }
  return { names, all: all || names.size === 0 };
}

/**
 * Stands in for a module that re-exports client modules: those names come
 * straight from their own module, the rest from the module itself. A name that
 * can't be read from its source (a type, or a CommonJS export) is looked up
 * when the code runs, so it can't stop the module from loading.
 */
function reexportSource({ abs, origins, names, all, realSpec }) {
  const real = JSON.stringify(realSpec);
  const own = moduleExports(abs);
  if (own.hasDefault) own.names.add("default");
  let out = "";
  let looked = false;
  for (const name of all ? new Set([...names, ...own.names, ...origins.keys()]) : names) {
    const origin = origins.get(name);
    if (origin?.name === "*") out += `export * as ${name} from ${JSON.stringify(origin.abs)};\n`;
    else if (origin) out += `export { ${origin.name} as ${name} } from ${JSON.stringify(origin.abs)};\n`;
    else if (own.names.has(name)) out += `export { ${name} } from ${real};\n`;
    else {
      out += name === "default" ? "export default __real.default;\n" : `export const ${name} = __real[${JSON.stringify(name)}];\n`;
      looked = true;
    }
  }
  return looked ? `import * as __real from ${real};\n${out}` : out;
}

/** The server-side module that stands in for a client module. */
export function islandWrapperSource({ abs, cwd, realSpec }) {
  const { names, hasDefault } = moduleExports(abs);
  let out = `import * as __R from "react";
import { serverIsland as __island } from ${JSON.stringify(ISLAND_SSR_PATH)};
import * as __real from ${JSON.stringify(realSpec)};
const __id = ${JSON.stringify(islandId(abs, cwd))};
const __types = new Set([Symbol.for("react.forward_ref"), Symbol.for("react.memo"), Symbol.for("react.lazy")]);
function __wrap(Comp, name) {
  if (typeof Comp !== "function" && !(Comp && __types.has(Comp.$$typeof))) return Comp;
  function SrIsland(props) { return __island(__R, Comp, __id, name, props); }
  SrIsland.displayName = "Island(" + name + ")";
  return SrIsland;
}
`;
  if (hasDefault) out += `export default __wrap(__real.default, "default");\n`;
  for (const name of names) {
    const key = JSON.stringify(name);
    out += /^[A-Z]/.test(name)
      ? `export const ${name} = __wrap(__real[${key}], ${key});\n`
      : `export const ${name} = __real[${key}];\n`;
  }
  return out;
}

// Wrappers live at a virtual path so the real module keeps its own path, and
// every importer in the bundle (wrapper or client module) shares one instance.
const ISLAND_SUFFIX = "?sr-island";
const REEXPORT_SUFFIX = "?sr-reexport";

/**
 * Bun plugin for server bundles: a client module imported by a server module
 * becomes an island boundary. `onIsland(abs)` reports each boundary.
 *
 * `sharedModule(abs)` may return the path of an already-built server copy of a
 * local client module; it's imported externally (by wrappers and by other
 * client modules) so separately built bundles share one instance of it, and
 * with it React contexts and module state.
 *
 * A module that isn't a client module can re-export one. A server module that
 * imports such a name gets the island boundary, a client module gets the real
 * component, and every other name still comes from the module that was named.
 */
export function islandBoundaryPlugin({ cwd, onIsland, skip = new Set(), externalizeBare = false, sharedModule = null }) {
  const bareSpecs = new Map();
  const sharedPaths = new Set();
  const reexports = new Map();
  const throughReexport = (abs, { path: spec, importer, kind }, fromClient) => {
    const origins = clientReexports(abs, cwd);
    if (!origins.size) return undefined;
    const taken = namesTakenFrom(importer, spec);
    const names = [...taken.names].sort();
    const all = taken.all || kind !== "import-statement";
    if (!all && !names.some((name) => origins.has(name))) return undefined;
    const path = `${abs}${REEXPORT_SUFFIX}=${fromClient ? "client" : "server"}:${all ? "*" : ""}${names.join()}`;
    reexports.set(path, { abs, origins, names, all, fromClient, realSpec: fromClient ? abs : spec });
    return { path, namespace: "sr-reexport" };
  };
  return {
    name: "sr-client-islands",
    setup(build) {
      // Stylesheets are processed on their own. Bundling them here as well would only
      // fail on addresses such as `url("/photo.jpg")`, which point into public/.
      build.onLoad({ filter: /\.css$/ }, (args) =>
        args.path.endsWith(".module.css") ? undefined : { contents: "", loader: "js" },
      );
      build.onResolve({ filter: /.*/ }, (args) => {
        if (!args.importer || args.kind === "entry-point" || args.kind === "entry-point-build") return undefined;
        const p = args.path;
        if (args.importer.endsWith(ISLAND_SUFFIX)) {
          if (sharedPaths.has(p)) return { path: p, external: true };
          if (isAbsoluteBuildPath(p)) return { path: p, namespace: "file" };
          if (externalizeBare || p === "react") return undefined;
          try {
            return { path: Bun.resolveSync(p, args.resolveDir || cwd) };
          } catch {
            return { path: p, external: true };
          }
        }
        if (args.importer.includes(REEXPORT_SUFFIX)) {
          const { fromClient, realSpec } = reexports.get(args.importer.replace(/^sr-reexport:/, ""));
          if (fromClient) return { path: p, namespace: "file" };
          if (p === realSpec) return { path: p, external: true };
          if (!bareSpecs.has(p)) sharedPaths.add(p);
          onIsland?.(p);
          return { path: p + ISLAND_SUFFIX, namespace: "sr-island" };
        }
        if (/\.__sr_fn_/.test(p)) return isAbsoluteBuildPath(p) ? { path: p, namespace: "file" } : undefined;
        const local = isLocalBuildSpecifier(p);
        const fromClient = isClientModule(args.importer);
        if (fromClient && externalizeBare && !(local && sharedModule)) return undefined;
        const abs = local ? resolveLocalSpecifier(p, args.importer, cwd) : resolveBareSpecifier(p, args.importer);
        if (!abs) return undefined;
        if (!isClientModule(abs)) {
          // Code bundled for a server file is looked at import by import, so only
          // a package kept outside the bundle hides what it re-exports.
          return fromClient !== externalizeBare && !(externalizeBare && local)
            ? throughReexport(abs, args, fromClient)
            : undefined;
        }
        if (fromClient) {
          const shared = sharedModule?.(abs);
          return shared ? { path: shared, external: true } : undefined;
        }
        if (skip.has(abs)) return undefined;
        if (!local) bareSpecs.set(abs, p);
        onIsland?.(abs);
        return { path: abs + ISLAND_SUFFIX, namespace: "sr-island" };
      });
      build.onLoad({ filter: /.*/, namespace: "sr-reexport" }, (args) => {
        const reexport = reexports.get(args.path);
        return { contents: reexportSource(reexport), loader: "js", resolveDir: dirname(reexport.abs) };
      });
      build.onLoad({ filter: /.*/, namespace: "sr-island" }, (args) => {
        const abs = args.path.slice(0, -ISLAND_SUFFIX.length);
        const bare = externalizeBare && bareSpecs.get(abs);
        const shared = !bare && sharedModule ? sharedModule(abs) : null;
        if (shared) sharedPaths.add(shared);
        const realSpec = bare || (sharedPaths.has(abs) ? abs : shared) || abs;
        return { contents: islandWrapperSource({ abs, cwd, realSpec }), loader: "js", resolveDir: dirname(abs) };
      });
    },
  };
}

/** Resolves React from the app so every island and the runtime share one copy. */
function dedupeReactPlugin(cwd) {
  const cache = new Map();
  return {
    name: "sr-dedupe-react",
    setup(build) {
      build.onResolve({ filter: REACT_SPECIFIER }, (args) => {
        if (!cache.has(args.path)) {
          let resolved = null;
          try {
            resolved = Bun.resolveSync(args.path, cwd);
          } catch {}
          cache.set(args.path, resolved);
        }
        const resolved = cache.get(args.path);
        return resolved ? { path: resolved } : undefined;
      });
    },
  };
}

function commonDir(paths) {
  let common = dirname(paths[0]).split(sep);
  for (const p of paths.slice(1)) {
    const parts = dirname(p).split(sep);
    let i = 0;
    while (i < common.length && i < parts.length && common[i] === parts[i]) i++;
    common = common.slice(0, i);
  }
  return common.join(sep) || sep;
}

function scratchDir(cwd) {
  const base = existsSync(join(cwd, "node_modules")) ? join(cwd, "node_modules", ".swift-rust") : join(cwd, ".swift-rust");
  const dir = join(base, `client-${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

export class ClientGraphError extends Error {
  constructor(message, logs) {
    super(message);
    this.name = "ClientGraphError";
    this.logs = logs || [];
  }
}

/**
 * Bun 1.3 prefixes `publicPath` to chunk paths relative to the importing file
 * (`<base>../../_chunks/x.js`), which resolves outside `base`. Rewrites those
 * specifiers to the emitted file; output from newer Bun is left as is.
 */
export function repairChunkSpecifiers(files, base) {
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const specifier = new RegExp(`(["'\`])${escaped}([^"'\`\\s]+)\\1`, "g");
  for (const [rel, file] of files) {
    if (typeof file.contents !== "string") continue;
    file.contents = file.contents.replace(specifier, (match, quote, path) => {
      if (files.has(path)) return match;
      const resolved = posix.join(posix.dirname(rel), path);
      return files.has(resolved) ? `${quote}${base}${resolved}${quote}` : match;
    });
  }
}

/**
 * Builds the runtime and every module in `modules` with code splitting.
 * Returns `{ files, maps, manifest, base }`: `maps` holds the source maps of a
 * development build by file; `files` maps paths under `base` to
 * `{ contents, type }` and includes `boot.js`; `manifest` maps island ids to
 * their module URLs.
 */
export async function buildClientGraph({ cwd, modules, build, dev = false, define = {}, plugins = [], minify = !dev }) {
  const list = [...modules].filter((file) => existsSync(file)).sort();
  const dir = scratchDir(cwd);
  const runtimeEntry = join(dir, "sr-runtime.mjs");
  writeFileSync(
    runtimeEntry,
    `import * as React from "react";
import * as ReactDOMClient from "react-dom/client";
import { flushSync } from "react-dom";
import { startRuntime } from ${JSON.stringify(CLIENT_RUNTIME_PATH)};
export function start(config) { return startRuntime({ React, ReactDOMClient, flushSync, ...config }); }
`,
  );
  const entrypoints = [runtimeEntry, ...list];
  const root = commonDir(entrypoints);
  const base = `${CLIENT_URL_PREFIX}${encodeURIComponent(build)}/`;
  let result;
  try {
    result = await Bun.build({
      entrypoints,
      root,
      splitting: true,
      format: "esm",
      target: "browser",
      minify,
      sourcemap: dev ? "external" : "none",
      // Absolute chunk imports, so an entry can be served from any path.
      publicPath: base,
      define: { "process.env.NODE_ENV": JSON.stringify(dev ? "development" : "production"), ...define },
      plugins: [dedupeReactPlugin(cwd), ...plugins],
      naming: {
        entry: "[dir]/[name]-[hash].[ext]",
        chunk: "_chunks/[name]-[hash].[ext]",
        asset: "_assets/[name]-[hash].[ext]",
      },
    });
  } catch (err) {
    throw new ClientGraphError(err?.message || String(err), err?.errors || err?.logs || []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  if (!result.success) throw new ClientGraphError("The client bundle failed to build", result.logs);

  const files = new Map();
  const maps = new Map();
  const entries = [];
  for (const output of result.outputs) {
    const rel = toPosix(output.path).replace(/^\.\//, "");
    if (output.kind === "sourcemap") {
      maps.set(rel.replace(/\.map$/, ""), await output.json());
      continue;
    }
    const contents = output.kind === "asset" ? new Uint8Array(await output.arrayBuffer()) : await output.text();
    files.set(rel, { contents, type: output.type || "text/javascript" });
    if (output.kind === "entry-point") entries.push(rel);
  }
  repairChunkSpecifiers(files, base);
  const outputFor = (abs) => {
    const stem = toPosix(relative(root, abs)).replace(/\.[^./]+$/, "");
    const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`^${escaped}-[A-Za-z0-9]+\\.js$`);
    return entries.find((rel) => re.test(rel)) || null;
  };
  const scratchRel = outputFor(runtimeEntry);
  if (!scratchRel) throw new ClientGraphError("The client runtime bundle is missing from the build output");
  // The entry was written to a scratch folder; serve it from the top level.
  const runtimeRel = scratchRel.slice(scratchRel.lastIndexOf("/") + 1);
  files.set(runtimeRel, files.get(scratchRel));
  files.delete(scratchRel);
  if (maps.has(scratchRel)) maps.set(runtimeRel, maps.get(scratchRel));
  const manifest = {};
  for (const abs of list) {
    const rel = outputFor(abs);
    if (rel) manifest[islandId(abs, cwd)] = base + rel;
  }
  const boot = `import { start } from "./${runtimeRel}";\nstart(${JSON.stringify({ manifest, build, dev })});\n`;
  files.set("boot.js", { contents: boot, type: "text/javascript;charset=utf-8" });
  return { files, maps, manifest, base };
}

/** Public env (NEXT_PUBLIC_* / SWIFT_RUST_PUBLIC_*) inlined into client code. */
export function publicEnvDefines(env = process.env) {
  const out = {};
  for (const [key, value] of Object.entries(env)) {
    if (value !== undefined && (key.startsWith("NEXT_PUBLIC_") || key.startsWith("SWIFT_RUST_PUBLIC_"))) {
      out[`process.env.${key}`] = JSON.stringify(value);
    }
  }
  return out;
}
