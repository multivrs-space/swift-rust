// Server-side island rendering, shared by the dev server, the build and the
// production route handler. React is passed in so the app's own copy is used.
//
// An island renders as its component's normal SSR output between two comment
// markers. Server-rendered element props (children included) render inline
// between slot markers, so the browser runtime can rebuild them as React
// elements and hydrate the whole page as one tree:
//
//   <!--sr:i {"i":"src/c.tsx","x":"Counter","p":{...}}--><!--$-->…<!--/$--><!--sr:/i-->
//
// React can't emit comments, so markers render as empty <template> elements
// (valid in every content model) and finalizeIslandHtml() rewrites them.
//
// A slot holding one element reaches the island as a stand-in element with the
// same props, so cloneElement (asChild) works as it does in the browser. When
// the island changes the element's props, the marker records the originals
// (`<!--sr:s children {"o":{...}}-->`) so the browser can rebuild the element
// the server passed rather than the merged one it rendered.

const MARKER_ATTR = "data-sr-m";
const MARKER_RE = /<template data-sr-m="([^"]*)"><\/template>/g;
export const ISLAND_COMMENT = "<!--sr:i ";
export const END_COMMENT_PREFIX = "<!--sr:end";

const helpers = new WeakMap();

// How islands render in the current tree. Bundles can hold their own copy of
// this module and their own namespace object for React, but share createElement.
const modeContexts = (globalThis.__SR_ISLAND_MODE__ ??= new WeakMap());
function modeContext(R) {
  let context = modeContexts.get(R.createElement);
  if (!context) modeContexts.set(R.createElement, (context = R.createContext(null)));
  return context;
}

/**
 * Renders `tree` with `mode.islands` counting its islands. With
 * `mode.slotsOnly`, client components are left out and only the server-rendered
 * content passed to them renders.
 */
export function withIslandMode(R, mode, tree) {
  return R.createElement(modeContext(R).Provider, { value: mode }, tree);
}

function helpersFor(R) {
  let h = helpers.get(R);
  if (h) return h;
  const marker = (value) => R.createElement("template", { [MARKER_ATTR]: value });
  function SrSlot({ name, seen, children }) {
    seen.add(name);
    return R.createElement(R.Fragment, null, marker(`s ${name}`), children, marker("/s"));
  }
  function SrSlotFallbacks({ seen, slots }) {
    const missing = Object.keys(slots).filter((name) => !seen.has(name));
    if (!missing.length) return null;
    return R.createElement(
      R.Fragment,
      null,
      ...missing.map((name) => R.createElement("template", { key: name, "data-sr-fallback": name }, slots[name])),
    );
  }
  const context = modeContext(R);
  function SrIslandRoot({ comp, id, name, passed }) {
    const mode = R.useContext(context);
    if (mode) mode.islands = (mode.islands || 0) + 1;
    if (!mode?.slotsOnly) return islandTree(R, comp, id, name, passed);
    const { slots } = splitIslandProps(R, passed);
    return R.createElement(
      R.Fragment,
      null,
      ...Object.keys(slots).map((key) => R.createElement(R.Fragment, { key }, slots[key])),
    );
  }
  h = { marker, SrSlot, SrSlotFallbacks, SrIslandRoot };
  helpers.set(R, h);
  return h;
}

function holdsElement(R, value) {
  if (value == null || typeof value !== "object") return false;
  if (R.isValidElement(value)) return true;
  if (Array.isArray(value)) return value.some((v) => holdsElement(R, v));
  return typeof value.then === "function";
}

// Props the browser runtime rebuilds: the error of error.tsx and its reset().
function clientValue(value) {
  if (value instanceof Error) return { $sr: "error", name: value.name, message: value.message, digest: value.digest };
  if (typeof value === "function" && value.$$srReload) return { $sr: "reload" };
  return jsonValue(value);
}

function jsonValue(value) {
  if (value === undefined || typeof value === "function" || typeof value === "symbol") return undefined;
  try {
    const text = JSON.stringify(value);
    return text === undefined ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Splits island props into JSON data (sent to the browser) and element slots. */
export function splitIslandProps(R, props) {
  const data = {};
  const slots = {};
  for (const key of Object.keys(props || {})) {
    if (key === "key" || key === "ref") continue;
    const value = props[key];
    if (holdsElement(R, value)) {
      slots[key] = value;
      continue;
    }
    const json = clientValue(value);
    if (json !== undefined) data[key] = json;
  }
  return { data, slots };
}

// Original values of the props an island changed on a slot element, for the
// browser to restore (null: the prop wasn't there). Handlers aren't markup.
function changedProps(original, next) {
  let changed = null;
  for (const key of new Set([...Object.keys(original), ...Object.keys(next)])) {
    if (key === "children" || key === "ref") continue;
    const before = original[key];
    const after = next[key];
    if (Object.is(before, after) || typeof before === "function" || typeof after === "function") continue;
    if (!changed) changed = {};
    const json = jsonValue(before);
    changed[key] = json === undefined ? null : json;
  }
  return changed;
}

function slotElement(R, marker, name, element, seen) {
  function SrSlotElement(props) {
    seen.add(name);
    const changed = changedProps(element.props, props);
    const meta = changed ? `s ${name} ${JSON.stringify({ o: changed })}` : `s ${name}`;
    return R.createElement(R.Fragment, null, marker(meta), R.cloneElement(element, props), marker("/s"));
  }
  const config = { ...element.props };
  if (element.key != null) config.key = element.key;
  return R.createElement(SrSlotElement, config);
}

function isSingleElement(R, value) {
  return R.isValidElement(value) && value.type !== R.Fragment;
}

// Island components the server has rendered, by island id and export name, so
// it can build the tree the browser builds from the HTML (see island-ids.mjs).
// Global: app bundles can load their own copy of this module.
const islandExports = (globalThis.__SR_ISLAND_EXPORTS__ ??= new Map());

/** Island modules as the browser runtime sees them: id → { exportName: component }. */
export function renderedIslandModules() {
  return {
    get(id) {
      const exports = islandExports.get(id);
      return exports ? Object.fromEntries(exports) : undefined;
    },
  };
}

/** Renders `Comp` as a hydratable island. */
export function serverIsland(R, Comp, id, exportName, props) {
  let exports = islandExports.get(id);
  if (!exports) islandExports.set(id, (exports = new Map()));
  exports.set(exportName, Comp);
  const { SrIslandRoot } = helpersFor(R);
  return R.createElement(SrIslandRoot, { comp: Comp, id, name: exportName, passed: props });
}

function islandTree(R, Comp, id, exportName, props) {
  const { marker, SrSlot, SrSlotFallbacks } = helpersFor(R);
  const { data, slots } = splitIslandProps(R, props);
  const seen = new Set();
  const passed = { ...props };
  for (const name of Object.keys(slots)) {
    const value = slots[name];
    passed[name] = isSingleElement(R, value)
      ? slotElement(R, marker, name, value, seen)
      : R.createElement(SrSlot, { name, seen }, value);
  }
  const meta = JSON.stringify({ i: id, x: exportName, p: data });
  return R.createElement(
    R.Fragment,
    null,
    marker(`i ${meta}`),
    R.createElement(R.Suspense, { fallback: null }, R.createElement(Comp, passed)),
    marker("/i"),
    Object.keys(slots).length ? R.createElement(SrSlotFallbacks, { seen, slots }) : null,
  );
}

/** Wraps a route segment so the browser keeps it mounted while `key` is stable. */
export function serverSegment(R, key, child) {
  const { marker } = helpersFor(R);
  return R.createElement(R.Fragment, null, marker(`g ${key}`), child, marker("/g"));
}

/** Marks content the browser wraps in the error.tsx at `island` (`{ i, x }`). */
export function serverErrorBoundary(R, island, child) {
  const { marker } = helpersFor(R);
  return R.createElement(R.Fragment, null, marker(`e ${JSON.stringify(island)}`), child, marker("/e"));
}

/** Rewrites marker templates into comments. */
export function finalizeIslandHtml(html) {
  if (typeof html !== "string" || !html.includes(MARKER_ATTR)) return html;
  return html.replace(MARKER_RE, (_, value) => `<!--sr:${value}-->`);
}

export function hasIslands(html) {
  return typeof html === "string" && html.includes(ISLAND_COMMENT);
}

/**
 * The comment that ends server-rendered body content. The browser runtime
 * hydrates everything before it; framework scripts follow it.
 */
export function bodyEndComment({ build, params }) {
  const json = JSON.stringify({ b: build, p: params || {} }).replace(/--/g, "-\\u002d").replace(/>/g, "\\u003e");
  return `${END_COMMENT_PREFIX} ${json}-->`;
}

export function bootScriptTag(build) {
  return `<script type="module" src="/_swift-rust/client/${encodeURIComponent(build)}/boot.js"></script>`;
}

/** Inserts the body-end comment and, when the page has islands, the boot script. */
export function injectClientRuntime(doc, { build, params }) {
  if (typeof doc !== "string" || doc.includes(END_COMMENT_PREFIX)) return doc;
  const tail = bodyEndComment({ build, params }) + (hasIslands(doc) ? bootScriptTag(build) : "");
  const at = doc.lastIndexOf("</body>");
  if (at === -1) return doc + tail;
  return doc.slice(0, at) + tail + doc.slice(at);
}

/** Segment keys: a layout persists while its directory and params are stable. */
export function segmentKey(dirRel, params, extra) {
  const names = [...String(dirRel).matchAll(/\[\[?(?:\.\.\.)?([^[\]]+)\]\]?/g)].map((m) => m[1]);
  const own = {};
  for (const name of names) if (params && name in params) own[name] = params[name];
  return `${dirRel}|${JSON.stringify(own)}${extra ? `|${extra}` : ""}`;
}
