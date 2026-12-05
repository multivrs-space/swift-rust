#!/usr/bin/env node
import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  cpSync,
  openSync,
  unlinkSync,
} from "node:fs";
import { delimiter, join, resolve, dirname, sep, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { buildClientGraph, CLIENT_URL_PREFIX, islandBoundaryPlugin, publicEnvDefines, scanClientModules } from "./client-graph.mjs";
import { diagnose, noAppDirDiagnostic, renderTerminal } from "./diagnostics.mjs";
import { normalizeBuildError } from "./error-overlay.mjs";
import {
  MULTIVRS_BINARY,
  MULTIVRS_MANIFEST,
  MULTIVRS_STATIC_DIR,
  buildMultivrsManifest,
  resolveBuildTarget,
  routeSrc,
  sortBySegments,
  validateMultivrsManifest,
} from "./targets.mjs";

const cwd = process.cwd();
const APP_DIR_CANDIDATES = [resolve(cwd, "src", "app"), resolve(cwd, "app")];
const APP_DIR = APP_DIR_CANDIDATES.find((p) => existsSync(p)) ?? resolve(cwd, "app");
const PUBLIC_DIR = resolve(cwd, "public");
const RUNTIME_DIR = resolve(fileURLToPath(import.meta.url), "..", "runtime");
const MULTIVRS_SERVER_RUNTIME = resolve(fileURLToPath(import.meta.url), "..", "multivrs-server.mjs");
const SERVER_CORE = resolve(fileURLToPath(import.meta.url), "..", "server-core.mjs");

function readProjectConfig() {
  const file = resolve(cwd, "swift-rust.config.json");
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, "utf8")) || {};
  } catch {
    return {};
  }
}

let BUILD_TARGET;
let TARGET_SOURCE;
try {
  ({ target: BUILD_TARGET, source: TARGET_SOURCE } = resolveBuildTarget({
    argv: process.argv.slice(2),
    env: process.env,
    config: readProjectConfig(),
  }));
} catch (e) {
  process.stderr.write(`error: ${e.message}\n  = help: swift-rust build --target multivrs | --target vercel\n`);
  process.exit(1);
}
const IS_VERCEL = BUILD_TARGET === "vercel";
// Names this build's client bundle (static/_swift-rust/client/<id>/). Pages
// carry it, so a browser on an older deployment reloads instead of mixing
// bundles. Set SWIFT_RUST_BUILD_ID for a reproducible id (e.g. a commit sha).
const BUILD_ID = (process.env.SWIFT_RUST_BUILD_ID || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`)
  .replace(/[^A-Za-z0-9._-]/g, "-");
const OUT_DIR = IS_VERCEL ? resolve(cwd, ".vercel", "output") : resolve(cwd, "dist");
const STATIC_DIR = join(OUT_DIR, IS_VERCEL ? "static" : MULTIVRS_STATIC_DIR);
const OUT_LABEL = IS_VERCEL ? ".vercel/output" : "dist";
const VERCEL_ENDPOINTS_PATH = "/_swift-rust/endpoints";
const serverRoutes = [];

const ROUTING_EXTS = [".tsx", ".ts", ".jsx", ".js"];

function parseEnvFile(filePath) {
  const out = {};
  if (!existsSync(filePath)) return out;
  try {
    const content = readFileSync(filePath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const cleaned = line.startsWith("export ") ? line.slice(7).trim() : line;
      const m = cleaned.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!m) continue;
      const key = m[1];
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        const quote = val[0];
        val = val.slice(1, -1);
        if (quote === '"') {
          val = val.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
        }
      } else {
        const hashIdx = val.indexOf(" #");
        if (hashIdx !== -1) val = val.slice(0, hashIdx).trim();
      }
      out[key] = val;
    }
  } catch {}
  return out;
}

let _envDefines = null;
const _fileEnv = {};
function getEnvDefines() {
  if (_envDefines) return _envDefines;
  const dotEnv = parseEnvFile(resolve(cwd, ".env"));
  const dotEnvLocal = parseEnvFile(resolve(cwd, ".env.local"));
  const dotEnvProd = parseEnvFile(resolve(cwd, ".env.production"));
  const dotEnvProdLocal = parseEnvFile(resolve(cwd, ".env.production.local"));
  const mergedFileEnv = { ...dotEnv, ...dotEnvLocal, ...dotEnvProd, ...dotEnvProdLocal };
  const defines = {
    "process.env.NODE_ENV": JSON.stringify("production"),
  };
  for (const [k, fileVal] of Object.entries(mergedFileEnv)) {
    const procVal = process.env[k];
    const prodVal = dotEnvProdLocal[k] ?? dotEnvProd[k];
    const isAutoLoadedFromDotEnv =
      procVal !== undefined &&
      prodVal !== undefined &&
      (procVal === dotEnv[k] || procVal === dotEnvLocal[k]) &&
      prodVal !== procVal;
    const resolved = procVal !== undefined && !isAutoLoadedFromDotEnv ? procVal : fileVal;
    process.env[k] = resolved;
    _fileEnv[k] = resolved;
    defines[`process.env.${k}`] = JSON.stringify(resolved);
  }
  for (const [k, v] of Object.entries(process.env)) {
    if (
      v !== undefined &&
      (k.startsWith("SWIFT_RUST_PUBLIC_") || k.startsWith("NEXT_PUBLIC_")) &&
      !(`process.env.${k}` in defines)
    ) {
      defines[`process.env.${k}`] = JSON.stringify(v);
    }
  }
  _envDefines = defines;
  return defines;
}

const isPublicEnvKey = (k) => k.startsWith("SWIFT_RUST_PUBLIC_") || k.startsWith("NEXT_PUBLIC_");

function getServerDefines() {
  const out = {};
  for (const [key, value] of Object.entries(getEnvDefines())) {
    const name = key.slice("process.env.".length);
    if (name === "NODE_ENV" || isPublicEnvKey(name)) out[key] = value;
  }
  return out;
}

function getServerEnvDefaults() {
  getEnvDefines();
  const out = {};
  for (const [k, v] of Object.entries(_fileEnv)) if (!isPublicEnvKey(k)) out[k] = v;
  return out;
}

// Scan a file's leading directives for a runtime / guard opt-in.
function scanFileDirectives(file) {
  const out = { runtime: null, guard: false };
  try {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const t = line.trim();
      if (!t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) continue;
      const m = t.match(/^["']use (bun|edge|node|worker|guard)["'];?$/);
      if (m) {
        if (m[1] === "guard") out.guard = true;
        else if (!out.runtime) out.runtime = m[1];
        continue;
      }
      if (/^["']use [a-z]+["'];?$/.test(t)) continue;
      break;
    }
  } catch {}
  return out;
}

// Source-level detection of a route's runtime/guard opt-in (page + layouts),
// so dynamic routes are emitted even when a build-time GET redirects.
function scanDirectives(pageFile) {
  const { layouts, templates } = collectChainFiles(pageFile);
  let runtime = null;
  let guard = false;
  for (const f of [pageFile, ...layouts.map((l) => l.file).filter(Boolean), ...(templates || []).filter(Boolean)]) {
    const d = scanFileDirectives(f);
    if (d.runtime && !runtime) runtime = d.runtime;
    if (d.guard) guard = true;
  }
  return { runtime, guardEnabled: guard };
}

function findRoutingFile(dir, base) {
  for (const ext of ROUTING_EXTS) {
    const f = join(dir, `${base}${ext}`);
    if (existsSync(f)) return f;
  }
  return null;
}

// Collect the routing files along a page's dir chain (outer → inner) plus the
// URL pattern segments (with [param] markers preserved). Mirrors the dev
// server's pipeline so the emitted function has the same behavior.
function collectChainFiles(pageFile) {
  const layouts = []; // { file, slots: [{ name, file }] }
  const templates = []; // (file | null) per segment
  const proxies = [];
  const schemas = [];
  const guards = [];
  const loaders = [];
  let actionFile = null;
  let queryFile = null;
  let stateFile = null;
  let seoFile = null;
  let i18nFile = null;
  let revalidateFile = null;
  const pattern = [];
  const pageDir = dirname(pageFile);
  const rel = pageDir.slice(APP_DIR.length).replace(/^[/\\]/, "");
  const segs = rel ? rel.split(sep) : [];
  if (APP_DIR.endsWith(`${sep}app`) && dirname(APP_DIR).endsWith(`${sep}src`)) {
    const rp = findRoutingFile(dirname(APP_DIR), "proxy");
    if (rp) proxies.push(rp);
  }
  const slotsFor = (d) => {
    const out = [];
    const subpath = relative(d, pageDir);
    try {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory() && e.name.startsWith("@")) {
          const sd = join(d, e.name);
          let file = null;
          if (subpath) {
            const nested = join(sd, subpath);
            if (existsSync(nested)) {
              file = findRoutingFile(nested, "page") || findRoutingFile(nested, "fragment") || findRoutingFile(nested, "default");
            }
          }
          if (!file) {
            file = findRoutingFile(sd, "page") || findRoutingFile(sd, "fragment") || findRoutingFile(sd, "default");
          }
          if (file) out.push({ name: e.name.slice(1), file });
        }
      }
    } catch {}
    return out;
  };
  let dir = APP_DIR;
  const scan = (d, isLeaf) => {
    const l = findRoutingFile(d, "layout");
    const t = findRoutingFile(d, "template");
    layouts.push({ file: l, slots: slotsFor(d) });
    templates.push(t);
    const p = findRoutingFile(d, "proxy");
    if (p) proxies.push(p);
    const s = findRoutingFile(d, "schema");
    if (s) schemas.push(s);
    const g = findRoutingFile(d, "guard");
    if (g) guards.push(g);
    const ld = findRoutingFile(d, "loader");
    if (ld) loaders.push(ld);
    const q = findRoutingFile(d, "query");
    if (q) queryFile = q;
    const st = findRoutingFile(d, "state");
    if (st) stateFile = st;
    const se = findRoutingFile(d, "seo");
    if (se) seoFile = se;
    const i = findRoutingFile(d, "i18n");
    if (i) i18nFile = i;
    const rv = findRoutingFile(d, "revalidate");
    if (rv) revalidateFile = rv;
    if (isLeaf) {
      const a = findRoutingFile(d, "action");
      if (a) actionFile = a;
    }
  };
  scan(dir, segs.length === 0);
  for (let i = 0; i < segs.length; i++) {
    dir = join(dir, segs[i]);
    if (!isRouteGroup(segs[i])) pattern.push(segs[i]);
    scan(dir, i === segs.length - 1);
  }
  // Segment dirs as the dev server keys them (app-relative, posix).
  const segmentDirs = layouts.map((_, i) => segs.slice(0, i).join("/"));
  return { layouts, templates, proxies, schemas, guards, loaders, actionFile, queryFile, stateFile, seoFile, i18nFile, revalidateFile, pattern, segmentDirs, pageDir: segs.join("/") };
}

function scanFileDirectivesRaw(file) {
  const found = [];
  try {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const t = line.trim();
      if (!t || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) continue;
      const m = t.match(/^["']use ([a-z]+)["'];?$/);
      if (m) {
        found.push(m[1]);
        continue;
      }
      break;
    }
  } catch {}
  return found;
}

function serializeRobots(data) {
  if (typeof data === "string") return data;
  if (!data || typeof data !== "object") return "";
  const lines = [];
  const rules = Array.isArray(data.rules) ? data.rules : data.rules ? [data.rules] : [];
  for (const rule of rules) {
    const agents = Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent || "*"];
    for (const a of agents) lines.push(`User-agent: ${a}`);
    const allows = Array.isArray(rule.allow) ? rule.allow : rule.allow ? [rule.allow] : [];
    for (const al of allows) lines.push(`Allow: ${al}`);
    const disallows = Array.isArray(rule.disallow) ? rule.disallow : rule.disallow ? [rule.disallow] : [];
    for (const d of disallows) lines.push(`Disallow: ${d}`);
    if (rule.crawlDelay) lines.push(`Crawl-delay: ${rule.crawlDelay}`);
  }
  if (data.sitemap) {
    const sitemaps = Array.isArray(data.sitemap) ? data.sitemap : [data.sitemap];
    for (const s of sitemaps) lines.push(`Sitemap: ${s}`);
  }
  if (data.host) lines.push(`Host: ${data.host}`);
  return lines.join("\n") + "\n";
}

function escapeXml(unsafe) {
  return String(unsafe).replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
    }
  });
}

function serializeSitemap(items) {
  if (typeof items === "string") return items;
  if (!Array.isArray(items)) return "";
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const item of items) {
    if (!item || !item.url) continue;
    xml += "  <url>\n";
    xml += `    <loc>${escapeXml(item.url)}</loc>\n`;
    if (item.lastModified) {
      const d = item.lastModified instanceof Date ? item.lastModified.toISOString() : String(item.lastModified);
      xml += `    <lastmod>${escapeXml(d)}</lastmod>\n`;
    }
    if (item.changeFrequency) {
      xml += `    <changefreq>${escapeXml(item.changeFrequency)}</changefreq>\n`;
    }
    if (item.priority !== undefined && item.priority !== null) {
      xml += `    <priority>${Number(item.priority).toFixed(1)}</priority>\n`;
    }
    xml += "  </url>\n";
  }
  xml += "</urlset>\n";
  return xml;
}

// Every "use client" module an island or client route file comes from, found
// in prerendered HTML and while bundling functions. The client graph builds
// them (plus the project's own client modules) into one split bundle.
const clientModules = new Set();

function noteIslandsInHtml(html) {
  for (const m of html.matchAll(/<!--sr:i (\{[^>]*?\})-->/g)) {
    try {
      const meta = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
      if (meta?.i) clientModules.add(resolve(cwd, meta.i));
    } catch {}
  }
}

function routeHandlerOptions({ pageFile, ns, runtime, head, guardEnabled }) {
  const f = collectChainFiles(pageFile);
  const shellFile = findRoutingFile(APP_DIR, "shell");
  const arr = (files) => `[${files.map((file) => ns(file)).join(", ")}]`;
  const opt = (file) => (file ? ns(file) : "undefined");
  const pageNs = ns(pageFile);
  const layoutsArr = `[${f.layouts.map((l) => (l.file ? ns(l.file) : "null")).join(", ")}]`;
  const templatesArr = `[${(f.templates || []).map((t) => (t ? ns(t) : "null")).join(", ")}]`;
  const slotsArr = `[${f.layouts.map((l) => `[${l.slots.map((s) => `{ name: ${JSON.stringify(s.name)}, mod: ${ns(s.file)} }`).join(", ")}]`).join(", ")}]`;
  const proxiesArr = arr(f.proxies);
  const schemasArr = arr(f.schemas);
  const guardsArr = arr(f.guards);
  const loadersArr = arr(f.loaders);
  const actionNs = opt(f.actionFile);
  const queryNs = opt(f.queryFile);
  const stateNs = opt(f.stateFile);
  const seoNs = opt(f.seoFile);
  const i18nNs = opt(f.i18nFile);
  const revNs = opt(f.revalidateFile);
  return (
    `{\n` +
    `  page: ${pageNs}, layouts: ${layoutsArr}, templates: ${templatesArr}, layoutMetas: ${layoutsArr}, slots: ${slotsArr},\n` +
    `  proxies: ${proxiesArr}, schemas: ${schemasArr}, guards: ${guardsArr}, guardEnabled: ${guardEnabled ? "true" : "false"},\n` +
    `  action: ${actionNs}, loaders: ${loadersArr}, query: ${queryNs}, state: ${stateNs},\n` +
    `  seo: ${seoNs}, i18n: ${i18nNs}, revalidate: ${revNs},\n` +
    `  shell: ${opt(shellFile)}, buildId: ${JSON.stringify(BUILD_ID)},\n` +
    `  segmentDirs: ${JSON.stringify(f.segmentDirs)}, pageDir: ${JSON.stringify(f.pageDir)},\n` +
    `  pattern: ${JSON.stringify(f.pattern)}, runtime: ${JSON.stringify(runtime)}, head: ${JSON.stringify(head)},\n` +
    `}`
  );
}

const SOURCE_EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs"];
const ACTION_SCAN_SKIP = new Set(["node_modules", "dist", "build", "out", "public", "target", "packages"]);
const toPosix = (p) => p.split(sep).join("/");

function routableChildDirs(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith(".") && !e.name.startsWith("@") && e.name !== "node_modules")
      .map((e) => e.name)
      .sort();
  } catch {
    return [];
  }
}

function buildDirTree(dir, annotate) {
  const node = { ...annotate(dir), children: [] };
  for (const name of routableChildDirs(dir)) node.children.push({ name, node: buildDirTree(join(dir, name), annotate) });
  return node;
}

function pruneTree(node, key) {
  const children = node.children
    .map((c) => ({ name: c.name, node: pruneTree(c.node, key) }))
    .filter((c) => c.node);
  if (!node[key] && !children.length) return null;
  return { ...node, children };
}

function treeEntries(node, key, prefix = []) {
  const out = node[key] ? [{ segments: prefix, file: node[key] }] : [];
  for (const c of node.children) out.push(...treeEntries(c.node, key, [...prefix, c.name]));
  return out;
}

function treeSource(node, keys, ns) {
  const parts = keys.filter((k) => node[k]).map((k) => `${k}: ${ns(node[k])}`);
  parts.push(`children: [${node.children.map((c) => `{ name: ${JSON.stringify(c.name)}, node: ${treeSource(c.node, keys, ns)} }`).join(", ")}]`);
  return `{ ${parts.join(", ")} }`;
}

const urlSegments = (dirSegments) =>
  dirSegments.filter((seg) => !isRouteGroup(seg)).map((seg) => seg.replace(/^%5F/i, "_"));

function isUserActionFile(file) {
  const rel = relative(cwd, file);
  if (!rel || rel.startsWith("..") || rel.includes("node_modules") || rel.startsWith(`packages${sep}`)) return false;
  return scanFileDirectivesRaw(file).includes("server") || /(?:^|[\\/])actions?\.(ts|js|mjs|tsx)$/.test(file);
}

function findActionFiles() {
  const out = [];
  const walk = (dir) => {
    let entries = [];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith(".")) continue;
      const full = join(dir, e.name);
      if (e.isDirectory()) {
        if (!ACTION_SCAN_SKIP.has(e.name)) walk(full);
      } else if (SOURCE_EXTS.includes(extname(e.name)) && !e.name.endsWith(".d.ts") && !/\.(test|spec)\./.test(e.name) && isUserActionFile(full)) {
        out.push(full);
      }
    }
  };
  walk(cwd);
  return out.sort();
}

function actionKeys(file) {
  const keys = [];
  for (const base of [cwd, APP_DIR, join(cwd, "src"), join(cwd, "src", "app")]) {
    const rel = relative(base, file);
    if (!rel || rel.startsWith("..")) continue;
    const posix = toPosix(rel);
    keys.push(posix, posix.replace(/\.(ts|tsx|js|jsx|mjs)$/, ""));
  }
  return [...new Set(keys)];
}

function defaultActionKeys() {
  return [
    join(APP_DIR, "actions.ts"),
    join(APP_DIR, "actions.tsx"),
    join(APP_DIR, "actions.js"),
    join(cwd, "src", "actions.ts"),
    join(cwd, "actions.ts"),
  ].map((f) => toPosix(relative(cwd, f)));
}

// API routes (app/api/**/route.ts), rpc.ts / stream.ts leaves and server
// actions: everything request-time that is not a page.
function collectEndpoints() {
  // route.ts handlers anywhere under app/ (app/api included), as one tree
  // rooted at the app dir and pruned to the folders that lead to a handler.
  const apiTree = pruneTree(buildDirTree(APP_DIR, (d) => ({ route: findRoutingFile(d, "route") })), "route");
  const apiRoutes = apiTree ? treeEntries(apiTree, "route") : [];
  let hasLeaf = false;
  const leafTree = buildDirTree(APP_DIR, (d) => {
    const rpc = findRoutingFile(d, "rpc");
    const stream = findRoutingFile(d, "page") ? null : findRoutingFile(d, "stream");
    if (rpc || stream) hasLeaf = true;
    return { rpc, stream };
  });
  const leafDirs = hasLeaf
    ? [...treeEntries(leafTree, "rpc"), ...treeEntries(leafTree, "stream")].map((e) => e.segments)
    : [];
  return {
    apiTree: apiRoutes.length ? apiTree : null,
    apiRoutes,
    hasApiDir: existsSync(join(APP_DIR, "api")),
    leafTree: hasLeaf ? leafTree : null,
    leafDirs: [...new Map(leafDirs.map((segs) => [segs.join("/"), segs])).values()],
    actionFiles: findActionFiles(),
  };
}

const hasEndpoints = (ep) => Boolean(ep.apiTree || ep.leafTree || ep.actionFiles.length);

function endpointDispatcherSource(ep, ns, onRequestError) {
  const apiTree = ep.apiTree ? treeSource(ep.apiTree, ["route"], ns) : "null";
  const leafTree = ep.leafTree ? treeSource(ep.leafTree, ["rpc", "stream"], ns) : "null";
  const findAction = ep.actionFiles.length
    ? `createActionRegistry([${ep.actionFiles.map((f) => `{ keys: ${JSON.stringify(actionKeys(f))}, mod: ${ns(f)} }`).join(", ")}], ${JSON.stringify(defaultActionKeys())})`
    : "null";
  return `createEndpointDispatcher({ apiTree: ${apiTree}, leafTree: ${leafTree}, findAction: ${findAction}, onRequestError: ${onRequestError} })`;
}

// Client code calls server actions through fetch stubs (as in the dev server).
function makeServerActionClientPlugin() {
  return {
    name: "sr-server-action-client",
    setup(build) {
      build.onLoad({ filter: /\.(ts|js|mjs|tsx|jsx)$/ }, (args) => {
        try {
          if (!isUserActionFile(args.path)) return undefined;
          const src = readFileSync(args.path, "utf8");
          if (/<[a-zA-Z_][\w.-]*(\s|>|\/)|React\.createElement\s*\(|_jsx(?:s|DEV)?\s*\(/.test(src)) return undefined;
          const rel = toPosix(relative(cwd, args.path));
          const exports = [];
          for (const m of src.matchAll(/export\s+(?:async\s+)?function\s+([a-zA-Z0-9_$]+)/g)) exports.push(m[1]);
          for (const m of src.matchAll(/export\s+(?:const|let|var)\s+([a-zA-Z0-9_$]+)/g)) exports.push(m[1]);
          let code = `import { createServerAction } from "swift-rust/action";\n`;
          for (const exp of exports) code += `export const ${exp} = createServerAction(${JSON.stringify(`${rel}#${exp}`)});\n`;
          return { contents: code, loader: "js" };
        } catch {
          return undefined;
        }
      });
    },
  };
}

// The browser bundle: the client runtime, every client module (project-wide,
// plus islands found in pages and functions) and their shared chunks, under
// static/_swift-rust/client/<build id>/. Only public env reaches it.
async function writeClientGraph() {
  const used = new Set(clientModules);
  const all = new Set([...scanClientModules(cwd), ...used]);
  const options = { cwd, build: BUILD_ID, dev: false, define: publicEnvDefines(process.env), plugins: [makeServerActionClientPlugin()] };
  let graph;
  try {
    graph = await buildClientGraph({ ...options, modules: all });
  } catch (err) {
    // A broken client file no page uses shouldn't fail the build.
    if (used.size === all.size) throw err;
    graph = await buildClientGraph({ ...options, modules: used });
  }
  const missing = [...used].filter((abs) => !Object.keys(graph.manifest).some((id) => resolve(cwd, id) === abs));
  const dir = join(STATIC_DIR, CLIENT_URL_PREFIX.slice(1), BUILD_ID);
  let bytes = 0;
  for (const [rel, file] of graph.files) {
    writeRawFile(dir, rel, file.contents);
    bytes += typeof file.contents === "string" ? Buffer.byteLength(file.contents) : file.contents.byteLength;
  }
  return { files: graph.files.size, bytes, islands: Object.keys(graph.manifest).length, missing };
}

// Tags exports of action modules with $$actionId (as the dev server does) so
// <Form action={fn}> rendered at request time posts to the right action.
function makeServerActionTagPlugin() {
  return {
    name: "sr-server-action-tag",
    setup(build) {
      build.onLoad({ filter: /\.(ts|js|mjs|tsx|jsx)$/ }, (args) => {
        try {
          if (/\.__sr_(raw|fn)_/.test(args.path) || !isUserActionFile(args.path)) return undefined;
          const src = readFileSync(args.path, "utf8");
          if (/<[a-zA-Z_][\w.-]*(\s|>|\/)|React\.createElement\s*\(|_jsx(?:s|DEV)?\s*\(/.test(src)) return undefined;
          const rel = toPosix(relative(cwd, args.path));
          const exports = [];
          for (const m of src.matchAll(/export\s+(?:async\s+)?function\s+([a-zA-Z0-9_$]+)/g)) exports.push(m[1]);
          for (const m of src.matchAll(/export\s+(?:const|let|var)\s+([a-zA-Z0-9_$]+)/g)) exports.push(m[1]);
          let code = `${src}\n`;
          for (const exp of exports) {
            code += `try { if (typeof ${exp} === "function") { ${exp}.$$actionId = ${JSON.stringify(`${rel}#${exp}`)}; } } catch (e) {}\n`;
          }
          const ext = extname(args.path).slice(1);
          return { contents: code, loader: ext === "ts" || ext === "tsx" ? ext : "js" };
        } catch {
          return undefined;
        }
      });
    },
  };
}

function findInstrumentationFile() {
  return [
    join(cwd, "src", "instrumentation.ts"),
    join(cwd, "src", "instrumentation.js"),
    join(cwd, "instrumentation.ts"),
    join(cwd, "instrumentation.js"),
  ].find((p) => existsSync(p));
}

// "use client" modules imported by server code (route files included) render
// as islands; each one found joins the client graph.
function islandPlugin() {
  return islandBoundaryPlugin({ cwd, onIsland: (abs) => clientModules.add(abs) });
}

// Bundle one route's request-time handler. On the Vercel target it is written
// as a .func; on Multivrs it is recorded for the single server bundle.
async function emitFunction({ route, funcRel, segments, pageFile, runtime, head, guardEnabled }) {
  if (typeof Bun === "undefined" || typeof Bun.build !== "function") return false;
  const fnCore = join(RUNTIME_DIR, "fn-core.mjs");
  const imports = [`import { makeRouteHandler } from ${JSON.stringify(fnCore)};`];
  let uid = 0;
  const ns = (file) => {
    const name = `__m${uid++}`;
    imports.push(`import * as ${name} from ${JSON.stringify(file)};`);
    return name;
  };

  // IMPORTANT: resolve every ns() (which appends to `imports`) BEFORE joining
  // `imports` — otherwise body-only modules go unimported.
  const handlerOpts = routeHandlerOptions({
    pageFile,
    ns,
    runtime,
    head,
    guardEnabled,
  });

  const instCandidate = findInstrumentationFile();
  let instBootstrap = "";
  if (instCandidate) {
    const instNs = ns(instCandidate);
    instBootstrap = `if (typeof ${instNs}.register === "function") await ${instNs}.register();\n`;
  }

  const entry =
    `${imports.join("\n")}\n` +
    `${instBootstrap}` +
    `const handler = makeRouteHandler(${handlerOpts});\n` +
    `export default handler;\n` +
    `export const fetch = handler;\n` +
    `export const GET = handler;\n` +
    `export const HEAD = handler;\n` +
    `export const POST = handler;\n` +
    `export const PUT = handler;\n` +
    `export const DELETE = handler;\n` +
    `export const PATCH = handler;\n` +
    `export const OPTIONS = handler;\n`;

  const rel = funcRel || (route === "/" ? "index.func" : `${route.replace(/^\//, "")}.func`);
  const funcDir = join(OUT_DIR, "functions", rel);
  const entryTmp = join(APP_DIR, `.__sr_fn_${process.pid}_${simpleHash(rel)}.js`);
  writeFileSync(entryTmp, entry);
  const temps = [];
  try {
    const isEdge = runtime === "edge";
    const result = await Bun.build({
      entrypoints: [entryTmp],
      target: isEdge ? "browser" : "node",
      format: "esm",
      minify: true,
      define: getEnvDefines(),
      plugins: [makeServerActionTagPlugin(), islandPlugin()],
      external: isEdge ? ["react-dom/server"] : [],
    });
    if (!result.success) {
      const wrapped = normalizeBuildError(new Error("Bundle failed"), result.logs, cwd);
      const diagnostic = diagnose(wrapped, { cwd, pageFile, context: `while bundling the function for ${route || rel}` });
      const error = new Error(diagnostic.title);
      error.diagnostic = diagnostic;
      throw error;
    }
    if (!IS_VERCEL) {
      serverRoutes.push({ segments, pageFile, runtime: "bun", head, guardEnabled });
      return true;
    }
    mkdirSync(funcDir, { recursive: true });
    writeFileSync(join(funcDir, "index.js"), await result.outputs[0].text());
    if (!isEdge) {
      writeFileSync(join(funcDir, "package.json"), '{\n  "type": "module"\n}\n');
    }
    const vcConfig = isEdge
      ? { runtime: "edge", entrypoint: "index.js" }
      : { runtime: "nodejs22.x", handler: "index.js", launcherType: "Nodejs", supportsResponseStreaming: true };
    writeFileSync(join(funcDir, ".vc-config.json"), `${JSON.stringify(vcConfig, null, 2)}\n`);
    return true;
  } finally {
    try {
      unlinkSync(entryTmp);
    } catch {}
    for (const t of temps) {
      try {
        unlinkSync(t);
      } catch {}
    }
  }
}

// Multivrs: bundle every server route, the image route and the router into
// one self-contained dist/server.mjs (no node_modules at runtime).
async function buildMultivrsServer(notFoundHtml, endpoints) {
  const fnCore = join(RUNTIME_DIR, "fn-core.mjs");
  const tag = `${process.pid}_${Date.now()}`;
  const envTmp = join(APP_DIR, `.__sr_fn_${tag}_env.js`);
  const entryTmp = join(APP_DIR, `.__sr_fn_${tag}_server.js`);
  const imports = [
    `import ${JSON.stringify(envTmp)};`,
    `import { makeRouteHandler } from ${JSON.stringify(fnCore)};`,
    `import { startServer } from ${JSON.stringify(MULTIVRS_SERVER_RUNTIME)};`,
    `import { createActionRegistry, createEndpointDispatcher } from ${JSON.stringify(SERVER_CORE)};`,
  ];
  const nsNames = new Map();
  const ns = (file) => {
    if (!nsNames.has(file)) {
      const name = `__m${nsNames.size}`;
      nsNames.set(file, name);
      imports.push(`import * as ${name} from ${JSON.stringify(file)};`);
    }
    return nsNames.get(file);
  };
  const routeLines = sortBySegments(serverRoutes).map((r) => {
    const opts = routeHandlerOptions({ ...r, ns });
    return `  { src: ${JSON.stringify(routeSrc(r.segments))}, handler: makeRouteHandler(${opts}) },`;
  });
  const instFile = findInstrumentationFile();
  const register = instFile ? `${ns(instFile)}.register` : "undefined";
  const onRequestError = instFile ? `${ns(instFile)}.onRequestError` : "undefined";
  const dispatch = hasEndpoints(endpoints) ? endpointDispatcherSource(endpoints, ns, onRequestError) : "null";
  const entry =
    `${imports.join("\n")}\n` +
    `await startServer({\n` +
    `  routes: [\n${routeLines.join("\n")}\n  ],\n` +
    `  dispatch: ${dispatch},\n` +
    `  notFoundHtml: ${JSON.stringify(notFoundHtml)},\n` +
    `  staticDir: ${JSON.stringify(MULTIVRS_STATIC_DIR)},\n` +
    `  register: ${register},\n` +
    `});\n`;
  const envDefaults = getServerEnvDefaults();
  writeFileSync(
    envTmp,
    `const defaults = ${JSON.stringify(envDefaults)};\n` +
      `for (const k of Object.keys(defaults)) if (process.env[k] === undefined) process.env[k] = defaults[k];\n`,
  );
  writeFileSync(entryTmp, entry);
  const temps = [];
  try {
    const result = await Bun.build({
      entrypoints: [entryTmp],
      target: "bun",
      format: "esm",
      minify: true,
      define: getServerDefines(),
      plugins: [
        makeServerActionTagPlugin(),
        islandPlugin(),
      ],
    });
    if (!result.success) {
      const wrapped = normalizeBuildError(new Error("Bundle failed"), result.logs, cwd);
      const diagnostic = diagnose(wrapped, { cwd, context: "while bundling dist/server.mjs" });
      const error = new Error(diagnostic.title);
      error.diagnostic = diagnostic;
      throw error;
    }
    const out = result.outputs.find((o) => o.kind === "entry-point") || result.outputs[0];
    writeFileSync(join(OUT_DIR, MULTIVRS_BINARY), await out.text());
  } finally {
    for (const t of [envTmp, entryTmp, ...temps]) {
      try {
        unlinkSync(t);
      } catch {}
    }
  }
}

function endpointManifestRoutes(ep) {
  const server = (segments) => ({ segments, renderMode: "ssr", runtime: "bun" });
  const routes = [];
  if (ep.actionFiles.length) routes.push(server(["_swift-rust", "action"]));
  for (const r of ep.apiRoutes) routes.push(server(urlSegments(r.segments)));
  if (ep.hasApiDir) routes.push(server(["api", "[[...path]]"]));
  for (const segs of ep.leafDirs) routes.push(server(urlSegments(segs)));
  return routes;
}

// Vercel: one function serves API routes, server actions and rpc/stream
// leaves; config.json rewrites send those paths to it with ?__sr_path=.
async function emitVercelEndpoints(endpoints) {
  const fnCore = join(RUNTIME_DIR, "fn-core.mjs");
  const imports = [
    `import { nodeToWebRequest, sendWebResponseToNode } from ${JSON.stringify(fnCore)};`,
    `import { createActionRegistry, createEndpointDispatcher, restoreRewrittenRequest } from ${JSON.stringify(SERVER_CORE)};`,
  ];
  const nsNames = new Map();
  const ns = (file) => {
    if (!nsNames.has(file)) {
      const name = `__m${nsNames.size}`;
      nsNames.set(file, name);
      imports.push(`import * as ${name} from ${JSON.stringify(file)};`);
    }
    return nsNames.get(file);
  };
  const instFile = findInstrumentationFile();
  const instNs = instFile ? ns(instFile) : null;
  const dispatch = endpointDispatcherSource(endpoints, ns, instNs ? `${instNs}.onRequestError` : "undefined");
  const methods = ["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"];
  const entry =
    `${imports.join("\n")}\n` +
    (instNs ? `if (typeof ${instNs}.register === "function") await ${instNs}.register();\n` : "") +
    `const dispatch = ${dispatch};\n` +
    `async function webFetch(request) {\n` +
    `  const response = await dispatch(await restoreRewrittenRequest(request));\n` +
    `  return response ?? new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });\n` +
    `}\n` +
    `async function handler(req, res) {\n` +
    `  if (res && typeof res.end === "function") {\n` +
    `    await sendWebResponseToNode(await webFetch(await nodeToWebRequest(req)), res);\n` +
    `    return;\n` +
    `  }\n` +
    `  return webFetch(req);\n` +
    `}\n` +
    `handler.fetch = handler;\n` +
    `export default handler;\n` +
    `export const fetch = handler;\n` +
    methods.map((m) => `export const ${m} = handler;\n`).join("");
  const entryTmp = join(APP_DIR, `.__sr_fn_${process.pid}_endpoints.js`);
  writeFileSync(entryTmp, entry);
  try {
    const result = await Bun.build({
      entrypoints: [entryTmp],
      target: "node",
      format: "esm",
      minify: true,
      define: getEnvDefines(),
      plugins: [makeServerActionTagPlugin()],
    });
    if (!result.success) {
      const wrapped = normalizeBuildError(new Error("Bundle failed"), result.logs, cwd);
      const diagnostic = diagnose(wrapped, { cwd, context: "while bundling the API / server action function" });
      const error = new Error(diagnostic.title);
      error.diagnostic = diagnostic;
      throw error;
    }
    const funcDir = join(OUT_DIR, "functions", ...VERCEL_ENDPOINTS_PATH.slice(1).split("/")) + ".func";
    mkdirSync(funcDir, { recursive: true });
    const out = result.outputs.find((o) => o.kind === "entry-point") || result.outputs[0];
    writeFileSync(join(funcDir, "index.js"), await out.text());
    writeFileSync(join(funcDir, "package.json"), '{\n  "type": "module"\n}\n');
    const vcConfig = { runtime: "nodejs22.x", handler: "index.js", launcherType: "Nodejs", supportsResponseStreaming: true };
    writeFileSync(join(funcDir, ".vc-config.json"), `${JSON.stringify(vcConfig, null, 2)}\n`);
  } finally {
    try {
      unlinkSync(entryTmp);
    } catch {}
  }
  const rewrite = (src, path) => ({ src, dest: `${VERCEL_ENDPOINTS_PATH}?__sr_path=${path}` });
  const routes = [];
  if (endpoints.actionFiles.length) routes.push(rewrite("^/_swift-rust/action/?$", "/_swift-rust/action"));
  if (endpoints.hasApiDir) routes.push(rewrite("^/api(/.*)?$", "/api$1"));
  for (const r of endpoints.apiRoutes) {
    const segs = urlSegments(r.segments);
    if (segs[0] !== "api") routes.push(rewrite(`^(${routeSrc(segs)})$`, "$1"));
  }
  for (const segs of endpoints.leafDirs) routes.push(rewrite(`^(${routeSrc(urlSegments(segs))})$`, "$1"));
  return routes;
}

function writeMultivrsManifest(staticRoutes, endpoints) {
  const manifest = buildMultivrsManifest([
    ...endpointManifestRoutes(endpoints),
    ...serverRoutes.map((r) => ({ segments: r.segments, renderMode: "ssr", runtime: "bun" })),
    ...staticRoutes.map((route) => ({ segments: route.split("/").filter(Boolean), renderMode: "wasm" })),
  ]);
  const problems = validateMultivrsManifest(manifest);
  if (problems.length) throw new Error(`invalid ${MULTIVRS_MANIFEST}: ${problems.join("; ")}`);
  writeFileSync(join(OUT_DIR, MULTIVRS_MANIFEST), `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

// Vercel runs functions on Bun when vercel.json sets bunVersion. Ensure it's
// present (preserving the rest of the file) so 'use bun' routes run on Bun.
function ensureBunVersion() {
  const file = resolve(cwd, "vercel.json");
  let json = {};
  if (existsSync(file)) {
    try {
      json = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      json = {};
    }
  }
  if (json.bunVersion) return;
  json.bunVersion = "1.x";
  writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);
  process.stdout.write(`  ${paint("cyan", "•")} set ${paint("bold", 'vercel.json "bunVersion": "1.x"')} for Bun functions\n`);
}

// Locate the bundled local fonts (installed @swift-rust/font, else monorepo).
function resolveLocalFontDir() {
  const candidates = [];
  try {
    const req = createRequire(import.meta.url);
    const pkg = req.resolve("@swift-rust/font/package.json");
    candidates.push(join(dirname(pkg), "src", "local"), join(dirname(pkg), "dist", "local"));
  } catch {}
  candidates.push(
    resolve(fileURLToPath(import.meta.url), "..", "..", "..", "..", "packages", "font", "src", "local"),
  );
  return candidates.find((d) => existsSync(d)) ?? null;
}

const PORT_START = parseInt(process.env.SWIFT_RUST_BUILD_PORT || "47321", 10);
const HOST = "127.0.0.1";
let PORT = PORT_START;
const ROUTE_TIMEOUT_MS = 30_000;
const HEALTH_TIMEOUT_MS = 30_000;

const OPT_CATCH_PARAM = /^\[\[\.{3}([^\]]+)\]\]$/;
const CATCH_PARAM = /^\[\.{3}([^\]]+)\]$/;
const NAMED_PARAM = /^\[([^\]]+)\]$/;

// (group) folders share layouts without adding a URL segment. Intercepting
// folders — (.), (..), (...) — are not groups.
function isRouteGroup(name) {
  return /^\([^.)][^)]*\)$/.test(name);
}

const PAGE_EXTENSIONS = ["page.tsx", "page.ts", "page.jsx", "page.js"];
const NOT_FOUND_FILES = ["not-found.tsx", "not-found.ts", "not-found.jsx", "not-found.js"];

const c = {
  reset: "\x1b[0m", bold: "\x1b[1m", dim: "\x1b[2m",
  red: "\x1b[31m", green: "\x1b[32m", yellow: "\x1b[33m",
  cyan: "\x1b[36m", gray: "\x1b[90m",
};
const useColor = process.stdout.isTTY !== false && !process.env.NO_COLOR;
const paint = (color, s) => (useColor ? `${c[color]}${s}${c.reset}` : s);
const fmtMs = (ms) => (ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(2)}s`);

let activeLogFile = null;

function findPageFile(dir) {
  for (const ext of PAGE_EXTENSIONS) {
    const p = join(dir, ext);
    if (existsSync(p)) return p;
  }
  return null;
}

function discoverPages(dir, base = "") {
  const pages = [];
  if (!existsSync(dir)) return pages;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    // Private folders (_folder) are excluded from routing
    if (entry.name.startsWith("_")) continue;
    // @slot dirs (parallel routes) are not URL segments — composed into layouts.
    if (entry.name.startsWith("@")) continue;
    // Intercepting route folders (.) are matched at runtime on soft navigations
    if (entry.name.startsWith("(.)") || entry.name.startsWith("(..)") || entry.name.startsWith("(...)")) continue;
    const full = join(dir, entry.name);
    let segName = entry.name;
    if (segName.startsWith("%5F") || segName.startsWith("%5f")) {
      segName = "_" + segName.slice(3);
    }
    if (entry.isDirectory()) {
      const optCatch = entry.name.match(OPT_CATCH_PARAM);
      if (optCatch) {
        const pageFile = findPageFile(full);
        if (pageFile) {
          pages.push({ type: "opt-catchall", dir: full, file: pageFile, base, paramName: optCatch[1] });
        }
        continue;
      }
      const catchAll = entry.name.match(CATCH_PARAM);
      if (catchAll) {
        const pageFile = findPageFile(full);
        if (pageFile) {
          pages.push({ type: "catchall", dir: full, file: pageFile, base, paramName: catchAll[1] });
        }
        continue;
      }
      const named = entry.name.match(NAMED_PARAM);
      if (named) {
        const pageFile = findPageFile(full);
        if (pageFile) {
          pages.push({ type: "dynamic", dir: full, file: pageFile, base, paramName: named[1] });
        }
        continue;
      }
      pages.push(...discoverPages(full, isRouteGroup(entry.name) ? base : base + "/" + segName));
    } else if (PAGE_EXTENSIONS.includes(entry.name)) {
      pages.push({ type: "static", file: full, route: base || "/" });
    }
  }
  return pages;
}

function findNotFoundFile(dir) {
  for (const name of NOT_FOUND_FILES) {
    const p = join(dir, name);
    if (existsSync(p)) return p;
  }
  return null;
}

async function enumerateParams(page) {
  for (const ext of PAGE_EXTENSIONS) {
    const p = join(page.dir, ext);
    if (!existsSync(p)) continue;
    try {
      const mod = await import(`${p}?t=${Date.now()}`);
      if (typeof mod.generateStaticParams === "function") {
        return await mod.generateStaticParams();
      }
    } catch {}
  }
  return [];
}

function routesFromParams(base, paramName, params, isOptional = false) {
  return params
    .map((p) => {
      const v = p[paramName];
      if (v == null || (Array.isArray(v) && v.length === 0)) {
        return isOptional ? (base || "/") : null;
      }
      return (base ? base + "/" : "/") + (Array.isArray(v) ? v.join("/") : String(v));
    })
    .filter(Boolean);
}

function findBun() {
  if (process.env.SWIFT_RUST_RUNTIME) return process.env.SWIFT_RUST_RUNTIME;
  if (process.versions?.bun) return process.execPath;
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

async function findFreePort(start) {
  const net = await import("node:net");
  const randomOffset = Math.floor(Math.random() * 5000);
  const initial = (start || 41000) + randomOffset;
  for (let p = initial; p < initial + 200; p++) {
    const ok = await new Promise((resolve) => {
      const sock = net.createServer();
      sock.once("error", () => resolve(false));
      sock.once("listening", () => sock.close(() => resolve(true)));
      sock.listen(p, HOST);
    });
    if (ok) return p;
  }
  throw new Error(`no free port in range ${initial}..${initial + 200}`);
}

function startDevServer(port, logFile) {
  const devServer = resolve(fileURLToPath(import.meta.url), "..", "dev-server.mjs");
  const runtime = findBun();
  if (!runtime) {
    throw new Error("swift-rust build requires Bun to prerender TS/TSX routes. Install Bun and make sure `bun` is on PATH.");
  }
  const stdio = logFile
    ? ["ignore", openSync(logFile, "w"), "inherit"]
    : ["ignore", "inherit", "inherit"];
  const proc = spawn(runtime, [devServer, "--port", String(port), "--hostname", HOST], {
    stdio,
    env: {
      ...process.env,
      NODE_ENV: process.env.NODE_ENV || "production",
      NO_COLOR: "1",
      SWIFT_RUST_BUILD: "1",
      SWIFT_RUST_BUILD_ID: BUILD_ID,
    },
    cwd,
  });
  proc.on("error", (e) => {
    const diagnostic = diagnose(e, { cwd, context: "while starting the prerender server" });
    process.stderr.write(`\n${renderTerminal(diagnostic, paint)}\n`);
  });
  return proc;
}

async function waitForServer(proc, timeoutMs = HEALTH_TIMEOUT_MS) {
  const start = Date.now();
  const url = `http://${HOST}:${PORT}/_swift-rust/health`;
  while (Date.now() - start < timeoutMs) {
    if (proc && proc.exitCode !== null) {
      let detail = "";
      try {
        if (activeLogFile && existsSync(activeLogFile)) {
          detail = `\nDev server log:\n` + readFileSync(activeLogFile, "utf8");
        }
      } catch {}
      throw new Error(`dev server exited unexpectedly with code ${proc.exitCode}.${detail}`);
    }
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`dev server did not become ready at ${url} within ${timeoutMs}ms`);
}

async function fetchRoute(pathname, timeoutMs = ROUTE_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`http://${HOST}:${PORT}${pathname}`, {
      signal: controller.signal,
      redirect: "manual",
    });
    return {
      status: res.status,
      body: await res.text(),
      runtime: res.headers.get("x-swift-rust-runtime") || "bun",
      dynamic: res.headers.get("x-swift-rust-dynamic") === "1",
      guardEnabled: res.headers.get("x-swift-rust-guard") === "1",
    };
  } finally {
    clearTimeout(timer);
  }
}

function tailDevLog(lines = 40) {
  if (!activeLogFile || !existsSync(activeLogFile)) return [];
  try {
    const all = readFileSync(activeLogFile, "utf8").split("\n");
    return all.slice(-lines);
  } catch {
    return [];
  }
}

function stripHmrScript(html) {
  return html.replace(/\s*<script src="\/_swift-rust\/hmr-client\.js"[^>]*>\s*<\/script>/g, "");
}

// The dev-time image endpoint (/_swift-rust/image) only exists while the dev
// server runs. On Vercel the platform serves an optimizing endpoint at
// /_vercel/image with the exact same query contract (url, w, q), so we swap the
// path prefix at build time. The `images` config written into config.json
// enables (and bounds) that optimizer. Handles `src`, `srcset`, and `&amp;`.
function rewriteImageUrls(html) {
  return html.split("/_swift-rust/image?").join("/_vercel/image?");
}

function writeStaticFile(outDir, pathname, html) {
  const rel = pathname === "/" ? "index.html" : `${pathname.replace(/^\//, "")}/index.html`;
  const outPath = join(outDir, rel);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
}

// Writes a literal file (e.g. 404.html) at static/<name>, NOT static/<name>/index.html.
function writeRawFile(outDir, name, contents) {
  const outPath = join(outDir, name);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, contents);
}

function simpleHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function writeConfigJson(outDir, _hasPublic, fnRoutes = [], endpointRoutes = []) {
  // Build Output API v3 config. Only schema-valid fields here — unknown
  // top-level fields or route properties are rejected at "Deploying outputs".
  const config = {
    version: 3,
    routes: [
      { src: "/_swift-rust/static/(.*)", headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
      // Client bundles are content-hashed and scoped to their build id.
      { src: "/_swift-rust/client/(.*)", headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
      { src: "/fonts/(.*)", headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
      // API routes, server actions, rpc/stream → the endpoints function.
      ...endpointRoutes,
      // [param] / catch-all routes → their request-time function.
      ...fnRoutes,
      { handle: "filesystem" },
      { src: "^(.*)$", status: 404, dest: "/404.html" },
    ],
    overrides: {
      "404.html": { path: "404", contentType: "text/html; charset=utf-8" },
    },
    // Enables Vercel's image optimizer (/_vercel/image). `sizes` MUST match the
    // widths <Image> requests (packages/image DEVICE_SIZES) or requests 400.
    images: {
      sizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
      formats: ["image/avif", "image/webp"],
      minimumCacheTTL: 86400,
      // Allow optimizing local SVG assets (e.g. blog covers); sandboxed by CSP.
      dangerouslyAllowSVG: true,
      contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    },
  };
  writeFileSync(join(outDir, "config.json"), `${JSON.stringify(config, null, 2)}\n`);
}

async function main() {
  const start = Date.now();
  getEnvDefines();
  const targetLabel = IS_VERCEL ? "→ .vercel/output (BOA v3)" : "→ dist (Multivrs)";
  process.stdout.write(`\n  ${paint("cyan", "▲")} ${paint("bold", "swift-rust build")} ${paint("dim", targetLabel)}\n`);

  if (!existsSync(APP_DIR)) {
    process.stderr.write(`\n${renderTerminal(diagnose({ diagnostic: noAppDirDiagnostic(cwd) }, { cwd }), paint)}\n\n`);
    process.exit(1);
  }

  process.stdout.write(`  ${paint("dim", "app:   ")} ${paint("cyan", APP_DIR.replace(cwd + sep, ""))}\n`);
  process.stdout.write(`  ${paint("dim", "target:")} ${paint("cyan", BUILD_TARGET)} ${paint("dim", `(${TARGET_SOURCE})`)}\n`);
  process.stdout.write(`  ${paint("dim", "out:   ")} ${paint("cyan", OUT_LABEL)}\n\n`);

  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(STATIC_DIR, { recursive: true });

  const pages = discoverPages(APP_DIR);
  const staticRoutes = pages.filter((p) => p.type === "static").map((p) => p.route);
  const optCatchalls = pages.filter((p) => p.type === "opt-catchall");
  const catchalls = pages.filter((p) => p.type === "catchall");
  const dynamics = pages.filter((p) => p.type === "dynamic");
  process.stdout.write(`  ${paint("dim", "•")} static routes: ${paint("bold", String(staticRoutes.length))}\n`);

  const paramFns = []; // dynamic pages with no static params → request-time functions
  for (const ca of optCatchalls) {
    const params = await enumerateParams(ca);
    if (params.length === 0) {
      paramFns.push(ca);
      process.stdout.write(`  ${paint("dim", "•")} opt-catch-all ${paint("cyan", ca.base + "/[[..." + ca.paramName + "]]")}: ${paint("cyan", "→ function")}\n`);
      continue;
    }
    const routes = routesFromParams(ca.base, ca.paramName, params, true);
    for (const r of routes) staticRoutes.push(r);
    process.stdout.write(`  ${paint("dim", "•")} opt-catch-all ${paint("cyan", ca.base + "/[[...]]")}: ${paint("bold", String(routes.length))}\n`);
  }
  for (const ca of catchalls) {
    const params = await enumerateParams(ca);
    if (params.length === 0) {
      paramFns.push(ca);
      process.stdout.write(`  ${paint("dim", "•")} catch-all ${paint("cyan", ca.base + "/[..." + ca.paramName + "]")}: ${paint("cyan", "→ function")}\n`);
      continue;
    }
    const routes = routesFromParams(ca.base, ca.paramName, params);
    for (const r of routes) staticRoutes.push(r);
    process.stdout.write(`  ${paint("dim", "•")} catch-all ${paint("cyan", ca.base + "/[...]")}: ${paint("bold", String(routes.length))}\n`);
  }
  for (const dyn of dynamics) {
    const params = await enumerateParams(dyn);
    if (params.length === 0) {
      paramFns.push(dyn);
      process.stdout.write(`  ${paint("dim", "•")} dynamic ${paint("cyan", dyn.base + "/[" + dyn.paramName + "]")}: ${paint("cyan", "→ function")}\n`);
      continue;
    }
    const routes = routesFromParams(dyn.base, dyn.paramName, params);
    for (const r of routes) staticRoutes.push(r);
    process.stdout.write(`  ${paint("dim", "•")} dynamic ${paint("cyan", dyn.base + "/[" + dyn.paramName + "]")}: ${paint("bold", String(routes.length))}\n`);
  }

  // route → page file (for static-type routes that may opt into a runtime fn).
  const routeToFile = new Map();
  for (const p of pages) if (p.type === "static") routeToFile.set(p.route, p.file);

  const allRoutes = [...new Set(staticRoutes)].sort();
  process.stdout.write(`  ${paint("dim", "•")} total: ${paint("bold", String(allRoutes.length))}\n`);
  const endpoints = collectEndpoints();
  if (hasEndpoints(endpoints)) {
    const parts = [
      endpoints.apiRoutes.length ? `${endpoints.apiRoutes.length} API route${endpoints.apiRoutes.length === 1 ? "" : "s"}` : null,
      endpoints.actionFiles.length ? `${endpoints.actionFiles.length} action module${endpoints.actionFiles.length === 1 ? "" : "s"}` : null,
      endpoints.leafDirs.length ? `${endpoints.leafDirs.length} rpc/stream` : null,
    ].filter(Boolean);
    process.stdout.write(`  ${paint("dim", "•")} endpoints: ${paint("bold", parts.join(", "))}\n`);
  }
  process.stdout.write("\n");

  process.stdout.write(`  ${paint("dim", "starting dev server on " + HOST + ":" + PORT_START + "…")}\n`);
  PORT = await findFreePort(PORT_START);
  process.stdout.write(`  ${paint("dim", "using port " + PORT + "\n")}\n`);
  activeLogFile =
    process.env.SWIFT_RUST_BUILD_LOG || join(tmpdir(), `swift-rust-build-dev-${process.pid}-${PORT}.log`);
  try { unlinkSync(activeLogFile); } catch {}
  const proc = startDevServer(PORT, activeLogFile);
  let okCount = 0;
  let skipCount = 0;
  let failCount = 0;
  let fnCount = 0;
  let usesBunFns = false;
  let fallbackHead = null;
  const fnConfigRoutes = [];
  const staticWritten = [];
  try {
    await waitForServer(proc);
    process.stdout.write(`  ${paint("green", "✓")} server ready\n\n`);

    for (const route of allRoutes) {
      try {
        const pageFile = routeToFile.get(route);
        if (pageFile && findRoutingFile(dirname(pageFile), "rpc")) {
          process.stdout.write(`  ${paint("cyan", "ƒ")} ${route} ${paint("dim", "(rpc.ts)")}\n`);
          continue;
        }
        const { status, body, runtime, dynamic, guardEnabled } = await fetchRoute(route);
        const localized = status === 200 ? stripHmrScript(body) : null;
        if (localized) noteIslandsInHtml(localized);
        const cleaned = localized && IS_VERCEL ? rewriteImageUrls(localized) : localized;
        if (cleaned && fallbackHead == null) {
          fallbackHead = (cleaned.match(/<head>([\s\S]*?)<\/head>/i) || [, ""])[1];
        }

        // Decide if this route is a request-time function. Prefer the live
        // headers (200 render); else fall back to a source directive scan so
        // guarded routes that redirect a build-time GET still get a function.
        let fnRuntime = null;
        let fnGuard = false;
        let fnHead = null;
        if (dynamic && pageFile) {
          fnRuntime = runtime;
          fnGuard = guardEnabled;
          fnHead = (cleaned?.match(/<head>([\s\S]*?)<\/head>/i) || [, ""])[1];
        } else if (pageFile && status !== 404) {
          const d = scanDirectives(pageFile);
          if (d.runtime) {
            fnRuntime = d.runtime;
            fnGuard = d.guardEnabled;
            fnHead = fallbackHead || "";
          }
        }

        if (fnRuntime && pageFile) {
          let emitted = false;
          try {
            emitted = await emitFunction({
              route,
              segments: route.split("/").filter(Boolean),
              pageFile,
              runtime: fnRuntime,
              head: fnHead,
              guardEnabled: fnGuard,
            });
          } catch (e) {
            printBuildError(e, `while emitting the function for ${route}`);
          }
          if (emitted) {
            fnCount++;
            if (fnRuntime === "bun") usesBunFns = true;
            process.stdout.write(`  ${paint("cyan", "ƒ")} ${route} ${paint("yellow", `[${fnRuntime}]`)}\n`);
            continue;
          }
        }

        if (status === 200) {
          writeStaticFile(STATIC_DIR, route, cleaned);
          staticWritten.push(route);
          okCount++;
          const rt = runtime && runtime !== "bun" ? ` ${paint("yellow", `[${runtime}]`)}` : "";
          process.stdout.write(`  ${paint("green", "✓")} ${route}${rt}\n`);
        } else if (status === 404) {
          skipCount++;
          process.stdout.write(`  ${paint("dim", "○")} ${route} ${paint("dim", "(404, skipped)")}\n`);
        } else {
          failCount++;
          process.stdout.write(`  ${paint("yellow", "!")} ${route} ${paint("dim", `(${status})`)}\n`);
          const embedded = diagnosticFromHtml(body);
          if (embedded) process.stdout.write(`\n${renderTerminal(embedded, paint)}\n`);
          else {
            const snippet = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
            if (snippet) process.stdout.write(`      ${paint("dim", snippet)}\n`);
          }
        }
      } catch (e) {
        failCount++;
        if (e?.name === "AbortError") {
          process.stdout.write(`  ${paint("red", "✗")} ${route} ${paint("dim", "timed out while rendering")}\n`);
        } else {
          printBuildError(e, `while rendering ${route}`);
        }
      }
    }

    // [param] / catch-all routes with no static params → one request-time
    // function each, matched via a config.json route.
    for (const dyn of paramFns) {
      const pageFile = dyn.file;
      const relDir = dirname(pageFile).slice(APP_DIR.length).replace(/^[/\\]/, "").split(sep).join("/");
      const funcRel = `${relDir}.func`;
      // The URL path: group folders aren't segments.
      const urlRel = relDir.split("/").filter((s) => s && !isRouteGroup(s)).join("/");
      const { runtime: dirRt, guardEnabled: dirGuard } = scanDirectives(pageFile);
      const runtime = dirRt || "bun";
      let emitted = false;
      try {
        emitted = await emitFunction({
          funcRel,
          segments: urlRel.split("/").filter(Boolean).map((seg) => seg.replace(/^%5F/i, "_")),
          pageFile,
          runtime,
          head: fallbackHead || "",
          guardEnabled: dirGuard,
        });
      } catch (e) {
        printBuildError(e, `while emitting the function for ${dyn.route || relDir}`);
      }
      if (emitted) {
        fnCount++;
        if (runtime === "bun") usesBunFns = true;
        let groupIdx = 0;
        const queryParts = [];
        let hasOptCatch = false;
        const srcSegs = urlRel.split("/").map((s) => {
          if (s.startsWith("[[...") && s.endsWith("]]")) {
            hasOptCatch = true;
            groupIdx++;
            queryParts.push(`__sr_p${groupIdx - 1}=$${groupIdx}`);
            return "(?:/(.*))?";
          }
          if (s.startsWith("[...") && s.endsWith("]")) {
            groupIdx++;
            queryParts.push(`__sr_p${groupIdx - 1}=$${groupIdx}`);
            return "(.*)";
          }
          if (s.startsWith("[") && s.endsWith("]")) {
            groupIdx++;
            queryParts.push(`__sr_p${groupIdx - 1}=$${groupIdx}`);
            return "([^/]+)";
          }
          return s;
        });
        let src;
        if (hasOptCatch) {
          const parts = urlRel.split("/");
          const optIdx = parts.findIndex((s) => s.startsWith("[[...") && s.endsWith("]]"));
          const prefix = parts.slice(0, optIdx).join("/");
          src = prefix ? `^/${prefix}(?:/(.*))?/?$` : `^/?(.*)$`;
        } else {
          src = `^/${srcSegs.join("/")}/?$`;
        }
        const dest = queryParts.length ? `/${relDir}?${queryParts.join("&")}` : `/${relDir}`;
        fnConfigRoutes.push({ src, dest });
        process.stdout.write(`  ${paint("cyan", "ƒ")} /${urlRel} ${paint("yellow", `[${runtime}]`)}\n`);
      }
    }

    if (failCount > 0) {
      const tail = tailDevLog(30);
      if (tail.length) {
        process.stdout.write(`\n  ${paint("dim", "dev server tail:")}\n`);
        for (const line of tail) process.stdout.write(`    ${paint("dim", line)}\n`);
      }
    }

    const notFoundFile = findNotFoundFile(APP_DIR);
    if (notFoundFile) {
      try {
        const { status, body } = await fetchRoute("/_not_found_");
        if (status === 200 || status === 404) {
          const html = stripHmrScript(body).replace(/<title>[^<]*<\/title>/, "<title>404 · Swift Rust</title>");
          noteIslandsInHtml(html);
          writeRawFile(STATIC_DIR, "404.html", html);
          process.stdout.write(`\n  ${paint("green", "✓")} 404.html\n`);
        }
      } catch (e) {
        process.stdout.write(`\n  ${paint("yellow", "!")} 404.html ${paint("dim", "fallback to minimal page")}\n`);
      }
    }
    if (!existsSync(join(STATIC_DIR, "404.html"))) {
      writeRawFile(STATIC_DIR, "404.html", `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><title>404 · Swift Rust</title></head>
<body><main style="font-family:system-ui;padding:4rem;text-align:center">
<h1>404</h1><p>This page could not be found.</p><a href="/">← Back home</a>
</main></body></html>`);
    }

    let clientGraphFailed = false;
    try {
      const graph = await writeClientGraph();
      const size = graph.bytes >= 1024 * 1024 ? `${(graph.bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(graph.bytes / 1024)} kB`;
      process.stdout.write(
        `  ${paint("green", "✓")} ${CLIENT_URL_PREFIX.slice(1)}${BUILD_ID}/ ${paint("dim", `(${graph.islands} client modules, ${graph.files} files, ${size})`)}\n`,
      );
      for (const abs of graph.missing) {
        process.stdout.write(`  ${paint("yellow", "!")} ${paint("dim", `no client bundle for ${relative(cwd, abs)}`)}\n`);
      }
    } catch (e) {
      clientGraphFailed = true;
      printBuildError(e?.logs?.length ? normalizeBuildError(e, e.logs, cwd) : e, "while bundling client components");
    }

    if (existsSync(RUNTIME_DIR)) {
      cpSync(RUNTIME_DIR, join(STATIC_DIR, "_swift-rust"), { recursive: true });
    }
    const hasPublic = existsSync(PUBLIC_DIR);
    if (hasPublic) {
      cpSync(PUBLIC_DIR, STATIC_DIR, { recursive: true });
      process.stdout.write(`  ${paint("green", "✓")} copied public/\n`);
    }

    // App-directory metadata icons (app/favicon.ico, app/icon.svg, …) → static root.
    // The <link> tags are already baked into the rendered HTML by the dev server.
    const APP_ICON_FILES = ["favicon.ico", "favicon.svg", "icon.svg", "icon.png", "apple-icon.png"];
    for (const name of APP_ICON_FILES) {
      const src = join(APP_DIR, name);
      if (existsSync(src)) {
        cpSync(src, join(STATIC_DIR, name));
        process.stdout.write(`  ${paint("green", "✓")} ${name}\n`);
      }
    }

    // Metadata route files: robots.ts/robots.js/robots.txt and sitemap.ts/sitemap.js/sitemap.xml
    const robotsFile = findRoutingFile(APP_DIR, "robots") || (existsSync(join(APP_DIR, "robots.txt")) ? join(APP_DIR, "robots.txt") : null);
    if (robotsFile) {
      if (robotsFile.endsWith(".txt")) {
        cpSync(robotsFile, join(STATIC_DIR, "robots.txt"));
        process.stdout.write(`  ${paint("green", "✓")} robots.txt\n`);
      } else {
        try {
          const mod = await import(`${robotsFile}?t=${Date.now()}`);
          const fn = mod.default ?? mod.robots;
          const data = typeof fn === "function" ? await fn() : (mod.default ?? mod.robots ?? mod);
          writeFileSync(join(STATIC_DIR, "robots.txt"), serializeRobots(data), "utf8");
          process.stdout.write(`  ${paint("green", "✓")} robots.txt\n`);
        } catch (e) {
          process.stdout.write(`  ${paint("yellow", "!")} robots.txt failed: ${e.message}\n`);
        }
      }
    }

    const sitemapFile = findRoutingFile(APP_DIR, "sitemap") || (existsSync(join(APP_DIR, "sitemap.xml")) ? join(APP_DIR, "sitemap.xml") : null);
    if (sitemapFile) {
      if (sitemapFile.endsWith(".xml")) {
        cpSync(sitemapFile, join(STATIC_DIR, "sitemap.xml"));
        process.stdout.write(`  ${paint("green", "✓")} sitemap.xml\n`);
      } else {
        try {
          const mod = await import(`${sitemapFile}?t=${Date.now()}`);
          const fn = mod.default ?? mod.sitemap;
          const data = typeof fn === "function" ? await fn() : (mod.default ?? mod.sitemap ?? mod);
          writeFileSync(join(STATIC_DIR, "sitemap.xml"), serializeSitemap(data), "utf8");
          process.stdout.write(`  ${paint("green", "✓")} sitemap.xml\n`);
        } catch (e) {
          process.stdout.write(`  ${paint("yellow", "!")} sitemap.xml failed: ${e.message}\n`);
        }
      }
    }

    // Client navigator runtime (SPA navigation). The rendered HTML references
    // /_swift-rust/navigator.js; emit it as a static asset so deployed sites
    // get client-side navigation too.
    const navSrc = join(RUNTIME_DIR, "navigator.js");
    if (existsSync(navSrc)) {
      writeRawFile(STATIC_DIR, "_swift-rust/navigator.js", readFileSync(navSrc));
      process.stdout.write(`  ${paint("green", "✓")} _swift-rust/navigator.js\n`);
    }

    // Bundled local fonts — the dev server serves these from
    // /_swift-rust/fonts/; emit them so deployed @font-face URLs resolve.
    const fontDir = resolveLocalFontDir();
    if (fontDir) {
      cpSync(fontDir, join(STATIC_DIR, "_swift-rust", "fonts"), { recursive: true });
      process.stdout.write(`  ${paint("green", "✓")} _swift-rust/fonts/\n`);
    }

    if (IS_VERCEL) {
      const endpointRoutes = hasEndpoints(endpoints) ? await emitVercelEndpoints(endpoints) : [];
      if (endpointRoutes.length) {
        fnCount++;
        process.stdout.write(`  ${paint("cyan", "ƒ")} ${VERCEL_ENDPOINTS_PATH} ${paint("dim", "(API routes, server actions, rpc/stream)")}\n`);
      }
      writeConfigJson(OUT_DIR, hasPublic, fnConfigRoutes, endpointRoutes);
    } else {
      await buildMultivrsServer(readFileSync(join(STATIC_DIR, "404.html"), "utf8"), endpoints);
      const endpointCount = endpointManifestRoutes(endpoints).length;
      const serverParts = [`${serverRoutes.length} page route${serverRoutes.length === 1 ? "" : "s"}`];
      if (endpointCount) serverParts.push(`${endpointCount} endpoint route${endpointCount === 1 ? "" : "s"}`);
      process.stdout.write(`  ${paint("green", "✓")} ${MULTIVRS_BINARY} ${paint("dim", `(${serverParts.join(", ")})`)}\n`);
      const manifest = writeMultivrsManifest(staticWritten, endpoints);
      process.stdout.write(`  ${paint("green", "✓")} ${MULTIVRS_MANIFEST} ${paint("dim", `(${manifest.routes.length} routes)`)}\n`);
    }

    const total = Date.now() - start;
    const outRel = OUT_DIR.startsWith(cwd + sep) ? OUT_DIR.slice(cwd.length + 1) : OUT_DIR;
    const skippedPart = skipCount > 0 ? paint("dim", `${skipCount} skipped`) : "";
    const failedPart = failCount > 0 ? paint("yellow", `${failCount} failed`) : paint("dim", "0 failed");
    const fnPart = fnCount > 0 ? `  ${paint("cyan", `${fnCount} function${fnCount === 1 ? "" : "s"}`)}` : "";
    const summary = `  ${paint("green", "✓")} ${okCount} ok  ${skippedPart}  ${failedPart}${fnPart}\n`;
    process.stdout.write(`\n  ${paint("bold", "done")} ${paint("dim", "in " + fmtMs(total))}\n`);
    process.stdout.write(summary);
    process.stdout.write(`  ${paint("dim", "output: " + outRel)}\n`);
    if (IS_VERCEL && usesBunFns) {
      ensureBunVersion();
    }
    if (!IS_VERCEL) {
      process.stdout.write(`  ${paint("dim", `run:    cd ${outRel} && PORT=8080 bun ${MULTIVRS_BINARY}`)}\n`);
    }
    process.stdout.write("\n");

    const treatFailuresAsWarning = okCount > 0;
    // Pages without their client bundle would never hydrate: always a failure.
    process.exitCode = !clientGraphFailed && (treatFailuresAsWarning || failCount === 0) ? 0 : 1;
  } finally {
    try { proc.kill(process.platform === "win32" ? undefined : "SIGTERM"); } catch {}
    setTimeout(() => {
      try { proc.kill(process.platform === "win32" ? undefined : "SIGKILL"); } catch {}
      process.exit(process.exitCode ?? 0);
    }, 2000).unref();
  }
}

function diagnosticFromHtml(body) {
  const match = String(body || "").match(/<script type="application\/json" id="__sr_diagnostic">([\s\S]*?)<\/script>/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

function printBuildError(err, context) {
  const diagnostic = err?.diagnostic || diagnose(err, { cwd, context });
  process.stdout.write(`\n${renderTerminal(diagnostic, paint)}\n`);
}

main().catch((e) => {
  printBuildError(e, "while building");
  process.exit(1);
});
