// Browser runtime for client islands.
//
// The server marks every island, slot and route segment with comments (see
// island-ssr.mjs). This runtime rebuilds the server-rendered <body> as one React
// tree: islands become their components, static markup becomes host elements,
// and server-rendered children become real React children of the island that
// received them. The tree hydrates once, so React context crosses island
// boundaries and every island shares one copy of React.
//
// Client navigation re-renders the same root with the next page's tree. React
// keeps whatever is unchanged mounted (layouts, their islands and state) and
// remounts a route segment only when its key changes.

const ELEMENT = 1;
const TEXT = 3;
const COMMENT = 8;

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr",
]);

// Lowercase attributes React reads as booleans: an empty value means true.
const BOOLEAN_ATTRS = new Set([
  "async", "capture", "checked", "controls", "default", "defer", "disabled", "download", "hidden", "inert",
  "loop", "multiple", "muted", "open", "required", "reversed", "scoped", "seamless", "selected",
]);

const RENAMED_ATTRS = {
  class: "className",
  for: "htmlFor",
  "xlink:actuate": "xlinkActuate",
  "xlink:arcrole": "xlinkArcrole",
  "xlink:href": "xlinkHref",
  "xlink:role": "xlinkRole",
  "xlink:show": "xlinkShow",
  "xlink:title": "xlinkTitle",
  "xlink:type": "xlinkType",
  "xml:base": "xmlBase",
  "xml:lang": "xmlLang",
  "xml:space": "xmlSpace",
};

for (const name of (
  "acceptCharset accessKey allowFullScreen autoCapitalize autoComplete autoCorrect autoFocus autoPlay cellPadding cellSpacing " +
  "colSpan contentEditable crossOrigin dateTime encType enterKeyHint fetchPriority formAction formEncType formMethod formNoValidate " +
  "formTarget frameBorder hrefLang httpEquiv imageSizes imageSrcSet inputMode itemID itemProp itemRef itemScope itemType " +
  "marginHeight marginWidth maxLength minLength noModule noValidate playsInline popoverTarget popoverTargetAction readOnly " +
  "referrerPolicy rowSpan spellCheck srcDoc srcLang srcSet tabIndex useMap"
).split(" ")) {
  RENAMED_ATTRS[name === "acceptCharset" ? "accept-charset" : name === "httpEquiv" ? "http-equiv" : name.toLowerCase()] = name;
}
for (const name of (
  "alignment-baseline baseline-shift clip-path clip-rule color-interpolation color-interpolation-filters dominant-baseline " +
  "fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant " +
  "font-weight glyph-orientation-horizontal glyph-orientation-vertical image-rendering letter-spacing lighting-color marker-end " +
  "marker-mid marker-start paint-order pointer-events shape-rendering stop-color stop-opacity stroke-dasharray stroke-dashoffset " +
  "stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering " +
  "transform-origin unicode-bidi vector-effect word-spacing writing-mode"
).split(" ")) {
  RENAMED_ATTRS[name] = name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}
const REACT_FLAGS = new Set(["allowFullScreen", "autoFocus", "autoPlay", "formNoValidate", "itemScope", "noModule", "noValidate", "playsInline", "readOnly"]);

const EXECUTABLE_SCRIPT = /^(|module|text\/javascript|application\/javascript|text\/ecmascript|application\/ecmascript)$/i;

export function unescapeAttribute(text) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

export function parseStyle(text) {
  const style = {};
  const declarations = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === ";" && depth === 0) {
      declarations.push(text.slice(start, i));
      start = i + 1;
    }
  }
  declarations.push(text.slice(start));
  for (const declaration of declarations) {
    const colon = declaration.indexOf(":");
    if (colon === -1) continue;
    let name = declaration.slice(0, colon).trim();
    const value = declaration.slice(colon + 1).trim();
    if (!name) continue;
    if (!name.startsWith("--")) {
      name = name.toLowerCase();
      if (name.startsWith("-ms-")) name = name.slice(1);
      name = name.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
    }
    style[name] = value;
  }
  return style;
}

export function elementProps(el) {
  const props = {};
  const tag = el.localName;
  for (const { name, value } of Array.from(el.attributes)) {
    if (name.startsWith("on")) continue;
    if (name === "style") {
      props.style = parseStyle(value);
    } else if (name === "value" && (tag === "input" || tag === "select")) {
      props.defaultValue = value;
    } else if (name === "checked" && tag === "input") {
      props.defaultChecked = true;
    } else if (BOOLEAN_ATTRS.has(name)) {
      props[name] = value === "" || value.toLowerCase() === name ? true : value;
    } else {
      const known = tag.includes("-") && name !== "class" ? name : RENAMED_ATTRS[name] || name;
      props[known] = REACT_FLAGS.has(known) ? true : value;
    }
  }
  return props;
}

function isHoistable(el) {
  if (el.closest?.("svg, noscript")) return false;
  const tag = el.localName;
  if (tag === "title" || tag === "meta" || tag === "link") return !el.hasAttribute("itemprop");
  return tag === "script" && el.hasAttribute("async") && el.hasAttribute("src");
}

function matchEnd(nodes, start, open, close) {
  let depth = 0;
  for (let i = start; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.nodeType !== COMMENT) continue;
    if (n.data.startsWith(open)) depth++;
    else if (n.data === close && --depth === 0) return i;
  }
  return -1;
}

function matchSuspenseEnd(nodes, start) {
  let depth = 0;
  for (let i = start; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.nodeType !== COMMENT) continue;
    if (n.data.startsWith("$")) depth++;
    else if (n.data === "/$" && --depth === 0) return i;
  }
  return -1;
}

const metaCache = new WeakMap();
function islandMeta(comment) {
  if (metaCache.has(comment)) return metaCache.get(comment);
  let meta = null;
  try {
    meta = JSON.parse(unescapeAttribute(comment.data.slice(5)));
  } catch {}
  metaCache.set(comment, meta);
  return meta;
}

/** Finds the `<!--sr:end …-->` comment that closes server-rendered content. */
export function findBodyEnd(body) {
  for (const n of Array.from(body.childNodes)) {
    if (n.nodeType === COMMENT && (n.data === "sr:end" || n.data.startsWith("sr:end "))) {
      let info = {};
      try {
        info = JSON.parse(n.data.slice(7)) || {};
      } catch {}
      return { node: n, info };
    }
  }
  return null;
}

export function contentNodes(body) {
  const end = findBodyEnd(body);
  const nodes = [];
  for (const n of Array.from(body.childNodes)) {
    if (end && n === end.node) break;
    nodes.push(n);
  }
  const tail = [];
  for (let n = end ? end.node : null; n; n = n.nextSibling) tail.push(n);
  return { nodes, tail, info: end ? end.info : {} };
}

export function islandIds(nodes, ids = new Set()) {
  for (const n of nodes) {
    if (n.nodeType === COMMENT) {
      if (n.data.startsWith("sr:i ")) {
        const meta = islandMeta(n);
        if (meta?.i) ids.add(meta.i);
      }
    } else if (n.nodeType === ELEMENT) {
      if (n.localName === "template") islandIds(Array.from(n.content.childNodes), ids);
      islandIds(Array.from(n.childNodes), ids);
    }
  }
  return ids;
}

/** Ids of the error.tsx modules named by `<!--sr:e …-->` markers. */
export function errorIds(nodes, ids = new Set()) {
  for (const n of nodes) {
    if (n.nodeType === COMMENT && n.data.startsWith("sr:e ")) {
      const meta = islandMeta(n);
      if (meta?.i) ids.add(meta.i);
    } else if (n.nodeType === ELEMENT) errorIds(Array.from(n.childNodes), ids);
  }
  return ids;
}

/** Rebuilds the props the server marked with `$sr`. */
export function reviveProps(props) {
  const out = { ...props };
  for (const [name, value] of Object.entries(out)) {
    if (!value || typeof value !== "object") continue;
    if (value.$sr === "error") {
      const error = new Error(value.message);
      error.name = value.name || "Error";
      if (value.digest) error.digest = value.digest;
      out[name] = error;
    } else if (value.$sr === "reload") out[name] = () => window.location.reload();
  }
  return out;
}

/**
 * Waits until every streamed Suspense boundary is in place. React batches the
 * moves, so the last ones can still be queued when the document has loaded.
 */
export async function streamSettled(body, timeoutMs = 5000) {
  const waiting = () => {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_COMMENT);
    while (walker.nextNode()) {
      const { data } = walker.currentNode;
      if (data === "$?" || data === "$~") return true;
    }
    return false;
  };
  const deadline = Date.now() + timeoutMs;
  while (waiting() && Date.now() < deadline) await new Promise((done) => setTimeout(done, 16));
}

function markIslandAncestors(nodes, marked) {
  let found = false;
  for (const n of nodes) {
    if (n.nodeType === COMMENT) {
      if (n.data.startsWith("sr:i ") || n.data.startsWith("sr:e ")) found = true;
    } else if (n.nodeType === ELEMENT && n.localName !== "template") {
      if (markIslandAncestors(Array.from(n.childNodes), marked)) {
        marked.add(n);
        found = true;
      }
    }
  }
  return found;
}

function slotMeta(comment) {
  const text = unescapeAttribute(comment.data.slice(5));
  const space = text.indexOf(" ");
  if (space === -1) return { name: text, original: null };
  let original = null;
  try {
    original = JSON.parse(text.slice(space + 1))?.o || null;
  } catch {}
  return { name: text.slice(0, space), original };
}

function isComponent(value) {
  return typeof value === "function" || (value !== null && typeof value === "object" && "$$typeof" in value);
}

/**
 * Builds React elements for server-rendered DOM nodes. `modules` maps island
 * ids to loaded module namespaces. Hoistable head elements found where React
 * would hydrate are collected in `hoisted` instead of rendered.
 */
export function createTreeBuilder(R, modules) {
  function asChildren(list) {
    if (list.length === 0) return null;
    if (list.length === 1) return list[0];
    return R.createElement(R.Fragment, null, ...list);
  }

  function findSlots(nodes, found) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.nodeType === COMMENT) {
        if (n.data.startsWith("sr:i ")) {
          const end = matchEnd(nodes, i, "sr:i ", "sr:/i");
          if (end > i) i = end;
        } else if (n.data.startsWith("sr:s ")) {
          const end = matchEnd(nodes, i, "sr:s ", "sr:/s");
          if (end > i) {
            const { name, original } = slotMeta(n);
            if (!(name in found)) found[name] = { nodes: nodes.slice(i + 1, end), original };
            i = end;
          }
        }
      } else if (n.nodeType === ELEMENT && n.localName !== "template") {
        findSlots(Array.from(n.childNodes), found);
      }
    }
  }

  function build(nodes, ctx) {
    const out = [];
    const counts = new Map();
    let position = 0;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.nodeType === TEXT) {
        out.push(n.data);
        continue;
      }
      if (n.nodeType === ELEMENT) {
        if (isHoistable(n)) {
          ctx.hoisted.push(n);
          continue;
        }
        out.push(element(n, position++, ctx));
        continue;
      }
      if (n.nodeType !== COMMENT) continue;
      const data = n.data;
      if (data.startsWith("sr:i ")) {
        const end = matchEnd(nodes, i, "sr:i ", "sr:/i");
        if (end === -1) continue;
        const fallbacks = {};
        for (let k = end + 1; k < nodes.length; k++) {
          const f = nodes[k];
          if (f.nodeType !== ELEMENT || f.localName !== "template" || !f.hasAttribute("data-sr-fallback")) break;
          fallbacks[f.getAttribute("data-sr-fallback")] = f;
        }
        out.push(island(islandMeta(n), nodes.slice(i + 1, end), fallbacks, counts, ctx));
        i = end;
      } else if (data.startsWith("sr:g ")) {
        const end = matchEnd(nodes, i, "sr:g ", "sr:/g");
        if (end === -1) continue;
        const key = `g:${unescapeAttribute(data.slice(5))}`;
        out.push(R.createElement(R.Fragment, { key }, ...build(nodes.slice(i + 1, end), ctx)));
        i = end;
      } else if (data.startsWith("sr:e ")) {
        const end = matchEnd(nodes, i, "sr:e ", "sr:/e");
        if (end === -1) continue;
        const meta = islandMeta(n);
        const mod = meta ? modules.get(meta.i) : undefined;
        const Comp = mod ? (mod[meta.x] ?? mod.default) : undefined;
        const children = build(nodes.slice(i + 1, end), ctx);
        out.push(R.createElement(ErrorBoundary, { key: `x:${position++}`, comp: Comp, at: ctx.at }, ...children));
        i = end;
      } else if (data.startsWith("$")) {
        const end = matchSuspenseEnd(nodes, i);
        if (end === -1) continue;
        const children = build(nodes.slice(i + 1, end), ctx);
        out.push(R.createElement(R.Suspense, { key: `$${position++}`, fallback: null }, ...children));
        i = end;
      }
    }
    return out;
  }

  function island(meta, inner, fallbacks, counts, ctx) {
    const base = meta ? `${meta.i}#${meta.x}` : "?";
    const n = counts.get(base) || 0;
    counts.set(base, n + 1);
    const key = `i:${base}:${n}`;
    const mod = meta ? modules.get(meta.i) : undefined;
    const Comp = mod ? (mod[meta.x] ?? mod.default) : undefined;
    if (!isComponent(Comp)) return R.createElement(R.Fragment, { key }, ...build(inner, ctx));
    const slots = {};
    findSlots(inner, slots);
    const props = reviveProps(meta.p || {});
    for (const name of Object.keys(slots)) {
      props[name] = restoreOriginal(asChildren(build(slots[name].nodes, ctx)), slots[name].original);
    }
    for (const name of Object.keys(fallbacks)) {
      if (!(name in slots)) props[name] = asChildren(build(Array.from(fallbacks[name].content.childNodes), ctx));
    }
    props.key = key;
    return R.createElement(boundaryFor(Comp), props);
  }

  // One stable boundary component per island component: it forwards props, so
  // an island passed as another island's asChild target receives cloned props.
  const boundaries = new WeakMap();
  function boundaryFor(Comp) {
    let Boundary = boundaries.get(Comp);
    if (!Boundary) {
      Boundary = function SrIsland(props) {
        return R.createElement(R.Suspense, { fallback: null }, R.createElement(Comp, props));
      };
      boundaries.set(Comp, Boundary);
    }
    return Boundary;
  }

  // The server rendered the island's merged version of a slot element; put back
  // the props it changed so the island merges onto the original again.
  function restoreOriginal(value, original) {
    if (!original || !R.isValidElement(value) || value.type === R.Fragment) return value;
    const props = { ...value.props };
    for (const [name, before] of Object.entries(original)) {
      const attribute = name === "className" ? "class" : name.toLowerCase();
      if (attribute !== name) delete props[attribute];
      if (before === null) delete props[name];
      else props[name] = before;
    }
    if (value.key != null) props.key = value.key;
    return R.createElement(value.type, props);
  }

  function element(el, position, ctx) {
    const tag = el.localName;
    const props = elementProps(el);
    if (VOID_TAGS.has(tag)) {
      props.key = `v${position}`;
      return R.createElement(tag, props);
    }
    if (tag === "textarea") {
      props.key = `v${position}`;
      props.defaultValue = el.value ?? el.textContent;
      return R.createElement(tag, props);
    }
    if (ctx.marked.has(el)) {
      props.key = `c${position}`;
      return R.createElement(tag, props, ...build(Array.from(el.childNodes), ctx));
    }
    const kids = el.childNodes;
    const raw = tag === "template" || tag === "script" || tag === "style";
    if (!raw && kids.length === 0) {
      props.key = `e${position}`;
      return R.createElement(tag, props);
    }
    if (!raw && kids.length === 1 && kids[0].nodeType === TEXT) {
      props.key = `t${position}`;
      return R.createElement(tag, props, kids[0].data);
    }
    props.key = `h${position}`;
    props.dangerouslySetInnerHTML = { __html: el.innerHTML };
    return R.createElement(tag, props);
  }

  // error.tsx around everything below its layout. A new page clears the error.
  class ErrorBoundary extends R.Component {
    constructor(props) {
      super(props);
      this.state = { error: null, at: props.at };
      this.reset = () => this.setState({ error: null });
    }
    static getDerivedStateFromError(error) {
      return { error: error ?? new Error("Unknown error") };
    }
    static getDerivedStateFromProps(props, state) {
      return props.at === state.at ? null : { error: null, at: props.at };
    }
    render() {
      const { error } = this.state;
      if (!error) return this.props.children;
      if (!isComponent(this.props.comp)) throw error;
      return R.createElement(this.props.comp, { error, reset: this.reset });
    }
  }

  let builds = 0;
  return function buildTree(nodes) {
    const ctx = { marked: new Set(), hoisted: [], at: ++builds };
    markIslandAncestors(nodes, ctx.marked);
    const children = build(nodes, ctx);
    return { element: R.createElement(R.Fragment, null, ...children), hoisted: ctx.hoisted };
  };
}

function attributeMap(el) {
  const map = new Map();
  for (const { name, value } of Array.from(el.attributes)) map.set(name, value);
  return map;
}

function runScript(source) {
  const type = source.getAttribute("type") || "";
  if (!EXECUTABLE_SCRIPT.test(type)) return;
  const script = document.createElement("script");
  for (const { name, value } of Array.from(source.attributes)) script.setAttribute(name, value);
  script.text = source.text;
  document.head.appendChild(script);
  if (!script.src && type !== "module") script.remove();
}

export function startRuntime(config) {
  if (window.__SR_RUNTIME__) return window.__SR_RUNTIME__;
  const { React: R, ReactDOMClient, flushSync, manifest, build: buildId, dev } = config;
  const modules = new Map();
  const nav = (window.__SR_NAV__ = window.__SR_NAV__ || {});
  const buildTree = createTreeBuilder(R, modules);
  if (dev) window.__SR_OWNER_STACK__ = () => R.captureOwnerStack?.() || "";
  let root = null;
  let serverBodyAttributes = new Map();
  let tail = [];

  function load(ids) {
    return Promise.all(
      [...ids].map(async (id) => {
        if (modules.has(id)) return;
        const url = manifest[id];
        if (!url) throw new Error(`[swift-rust] no client bundle for ${id}`);
        modules.set(id, await import(url));
      }),
    );
  }

  // An error.tsx that can't load must not stop the page.
  function loadBoundaries(nodes) {
    const ids = [...errorIds(nodes)].filter((id) => id in manifest);
    return load(ids).catch((err) => {
      if (dev) console.error(err);
    });
  }

  function setRoute(info) {
    nav.params = info?.p || {};
  }

  function adoptHoisted(nodes) {
    for (const node of nodes) {
      if (node.ownerDocument === document && node.parentNode) {
        document.head.appendChild(node);
        continue;
      }
      const tag = node.localName;
      if (tag === "title") {
        document.title = node.textContent || document.title;
        continue;
      }
      if (Array.from(document.head.children).some((existing) => existing.isEqualNode(node))) continue;
      const copy = document.importNode(node, true);
      if (tag === "script") {
        runScript(copy);
        continue;
      }
      document.head.appendChild(copy);
    }
  }

  function replaceTail(next) {
    for (const node of tail) node.parentNode?.removeChild(node);
    const added = [];
    for (const node of next) {
      if (node.nodeType === ELEMENT && node.localName === "script") {
        if ((node.getAttribute("type") || "") === "module") continue;
        const script = document.createElement("script");
        for (const { name, value } of Array.from(node.attributes)) script.setAttribute(name, value);
        script.text = node.text;
        script.__srTail = true;
        document.body.appendChild(script);
        added.push(script);
        continue;
      }
      const copy = document.importNode(node, true);
      document.body.appendChild(copy);
      added.push(copy);
    }
    tail = added;
  }

  function syncBodyAttributes(nextBody) {
    const next = attributeMap(nextBody);
    const body = document.body;
    for (const [name, value] of next) if (serverBodyAttributes.get(name) !== value) body.setAttribute(name, value);
    for (const name of serverBodyAttributes.keys()) if (!next.has(name)) body.removeAttribute(name);
    serverBodyAttributes = next;
  }

  function prepare(doc) {
    const { nodes, tail: nextTail, info } = contentNodes(doc.body);
    if (!dev && info.b && info.b !== buildId) return Promise.resolve(null);
    const ids = islandIds(nodes);
    for (const id of ids) if (!(id in manifest)) return Promise.resolve(null);
    return Promise.all([load(ids), loadBoundaries(nodes)]).then(
      () => {
        const { element, hoisted } = buildTree(nodes);
        return () => {
          setRoute(info);
          const before = new Set(Array.from(document.body.getElementsByTagName("script")));
          flushSync(() => root.render(element));
          syncBodyAttributes(doc.body);
          replaceTail(nextTail);
          adoptHoisted(hoisted);
          for (const script of Array.from(document.body.getElementsByTagName("script"))) {
            if (!before.has(script) && !script.__srTail) runScript(script);
          }
          window.dispatchEvent(new CustomEvent("sr:route", { detail: { params: nav.params } }));
        };
      },
      (err) => {
        if (dev) console.error(err);
        return null;
      },
    );
  }

  const runtime = { build: buildId, manifest, modules, prepare, get root() { return root; } };
  window.__SR_RUNTIME__ = runtime;

  const boot = async () => {
    await streamSettled(document.body);
    const { nodes, tail: initialTail, info } = contentNodes(document.body);
    tail = initialTail;
    setRoute(info);
    serverBodyAttributes = attributeMap(document.body);
    await Promise.all([load(islandIds(nodes)), loadBoundaries(nodes)]);
    const { element, hoisted } = buildTree(nodes);
    for (const node of hoisted) document.head.appendChild(node);
    root = ReactDOMClient.hydrateRoot(document.body, element, {
      onRecoverableError(error) {
        if (!dev) return;
        console.warn("[swift-rust] hydration recovered:", error);
        window.__SR_REPORT_ERROR__?.(error);
      },
    });
    nav.runtime = runtime;
    window.dispatchEvent(new CustomEvent("sr:hydrated"));
  };
  boot().catch((err) => console.error("[swift-rust] could not load client islands", err));
  return runtime;
}
