// Source transforms shared by the dev server and the build: server actions and
// "use cache" modules.
import { readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, sep } from "node:path";
import { resolveLocalSpecifier } from "./client-graph.mjs";
import { isLocalBuildSpecifier } from "./runtime/path-specifier.mjs";

const toPosix = (p) => p.split(sep).join("/");

const leadingDirectives = (file) => {
  const found = [];
  try {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const t = line.trim();
      if (!t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) continue;
      const m = t.match(/^["']use ([a-z]+)["'];?$/);
      if (!m) break;
      found.push(m[1]);
    }
  } catch {}
  return found;
};

// A file that renders JSX is a component, not a module of actions. Type
// arguments such as Promise<void> look like tags, so only .ts is taken as is.
function rendersJsx(file, src) {
  const ext = extname(file);
  if (ext === ".ts" || ext === ".mts") return false;
  return /<\/[A-Za-z>]|\/>|React\.createElement\s*\(|_jsx(?:s|DEV)?\s*\(/.test(src);
}

function exportedNames(src) {
  const names = [];
  for (const m of src.matchAll(/export\s+(?:async\s+)?function\s+([a-zA-Z0-9_$]+)/g)) names.push(m[1]);
  for (const m of src.matchAll(/export\s+(?:const|let|var)\s+([a-zA-Z0-9_$]+)/g)) names.push(m[1]);
  return names;
}

function actionPlugin({ name, cwd, isActionFile, transform }) {
  return {
    name,
    setup(build) {
      build.onLoad({ filter: /\.(ts|js|mjs|tsx|jsx)$/ }, (args) => {
        try {
          if (/\.__sr_(raw|fn)_/.test(args.path) || !isActionFile(args.path)) return undefined;
          const src = readFileSync(args.path, "utf8");
          if (rendersJsx(args.path, src)) return undefined;
          const rel = toPosix(relative(cwd, args.path));
          const ext = extname(args.path).slice(1);
          return transform(src, exportedNames(src).map((n) => ({ name: n, id: `${rel}#${n}` })), ext === "ts" || ext === "tsx" ? ext : "js");
        } catch {
          return undefined;
        }
      });
    },
  };
}

/** Browser code calls server actions through fetch stubs. */
export const serverActionClientPlugin = ({ cwd, isActionFile }) =>
  actionPlugin({
    name: "sr-server-action-client",
    cwd,
    isActionFile,
    transform: (_src, exports) => ({
      contents: [
        `import { createServerAction } from "swift-rust/action";`,
        ...exports.map(({ name, id }) => `export const ${name} = createServerAction(${JSON.stringify(id)});`),
      ].join("\n"),
      loader: "js",
    }),
  });

/** Gives server actions their id, so forms rendered on the server can post to them. */
export const serverActionTagPlugin = ({ cwd, isActionFile }) =>
  actionPlugin({
    name: "sr-server-action-tag",
    cwd,
    isActionFile,
    transform: (src, exports, loader) => ({
      contents: `${src}\nimport { tagServerAction as __srTagAction } from "swift-rust/action";\n${exports
        .map(({ name, id }) => `try { __srTagAction(${name}, ${JSON.stringify(id)}); } catch {}`)
        .join("\n")}\n`,
      loader,
    }),
  });

// Which exported names of a "use cache" module are async functions (the only
// ones safe to wrap, since cache() always returns a Promise).
function detectAsyncExports(src) {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  const asyncNamed = new Set();
  const allNamed = new Set();
  const hasDefault = /\bexport\s+default\b/.test(code);
  const defaultAsync = /\bexport\s+default\s+async\b/.test(code);
  for (const m of code.matchAll(/\bexport\s+(async\s+)?function\s+([A-Za-z_$][\w$]*)/g)) {
    allNamed.add(m[2]);
    if (m[1]) asyncNamed.add(m[2]);
  }
  for (const m of code.matchAll(/\bexport\s+const\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*(async\b)?/g)) {
    allNamed.add(m[1]);
    if (m[2]) asyncNamed.add(m[1]);
  }
  for (const m of code.matchAll(/\bexport\s*\{([^}]*)\}/g)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name && name !== "default" && !name.startsWith("type ")) allNamed.add(name);
    }
  }
  return { asyncNamed, allNamed: [...allNamed], defaultAsync, hasDefault };
}

let rawFiles = 0;

function cacheWrapperSource(abs, cwd, temps) {
  const src = readFileSync(abs, "utf8");
  const { asyncNamed, allNamed, defaultAsync, hasDefault } = detectAsyncExports(src);
  const rawPath = join(dirname(abs), `.__sr_raw_${process.pid}_${rawFiles++}_${Math.random().toString(36).slice(2)}__${basename(abs)}`);
  writeFileSync(rawPath, src);
  temps.push(rawPath);
  const tag = toPosix(relative(cwd, abs));
  const wrap = (name) => `__cache(__real[${JSON.stringify(name)}], { tags: ${JSON.stringify([tag])}, id: ${JSON.stringify(`${tag}#${name}`)} })`;
  const out = [`import { cache as __cache } from "swift-rust/cache";`, `import * as __real from ${JSON.stringify(rawPath)};`];
  if (hasDefault) out.push(`export default ${defaultAsync ? wrap("default") : "__real.default"};`);
  for (const n of allNamed) out.push(`export const ${n} = ${asyncNamed.has(n) ? wrap(n) : `__real[${JSON.stringify(n)}]`};`);
  return `${out.join("\n")}\n`;
}

/**
 * Remembers the results of the async functions a "use cache" module exports.
 * Files written while bundling are added to `temps` for the caller to delete.
 */
export function useCachePlugin({ cwd, temps }) {
  const isCached = (file) => leadingDirectives(file).includes("cache");
  return {
    name: "sr-use-cache",
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        const p = args.path;
        if (args.kind === "entry-point" || args.kind === "entry-point-build" || !isLocalBuildSpecifier(p)) return undefined;
        // The copy of the original module, resolved from a virtual namespace.
        if (/\.__sr_raw_/.test(p)) return { path: p, namespace: "file" };
        if (args.importer && isCached(args.importer)) return undefined;
        const abs = resolveLocalSpecifier(p, args.importer, cwd);
        return abs && isCached(abs) ? { path: abs, namespace: "sr-cache" } : undefined;
      });
      build.onLoad({ filter: /.*/, namespace: "sr-cache" }, (args) => ({
        contents: cacheWrapperSource(args.path, cwd, temps),
        loader: "js",
        resolveDir: dirname(args.path),
      }));
    },
  };
}
