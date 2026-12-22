// A small HTML parser for markup React rendered on the server. It builds the
// part of the DOM API the browser runtime's tree builder reads (client-runtime
// createTreeBuilder), so the server can build the same React tree the browser
// hydrates. It is not a general HTML parser: React output is well formed
// (every element closed, attributes quoted, text escaped), and only the
// boundaries of `dangerouslySetInnerHTML` content need to come out right.

const ELEMENT = 1;
const TEXT = 3;
const COMMENT = 8;

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr",
]);
const RAW_TEXT_TAGS = new Set(["script", "style"]);
const ESCAPABLE_RAW_TEXT_TAGS = new Set(["textarea", "title"]);
const NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text) {
  if (!text.includes("&")) return text;
  return text.replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] !== "#") return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    const hex = entity[1] === "x" || entity[1] === "X";
    const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    try {
      return String.fromCodePoint(code);
    } catch {
      return match;
    }
  });
}

class TextNode {
  constructor(data) {
    this.nodeType = TEXT;
    this.data = data;
    this.parentNode = null;
  }
  get textContent() {
    return this.data;
  }
}

class CommentNode {
  constructor(data) {
    this.nodeType = COMMENT;
    this.data = data;
    this.parentNode = null;
  }
}

class ElementNode {
  constructor(localName, attributes, source) {
    this.nodeType = ELEMENT;
    this.localName = localName;
    this.attributes = attributes;
    this.childNodes = [];
    this.parentNode = null;
    // A template's children belong to its content fragment, as in the browser.
    this.content = localName === "template" ? { childNodes: [] } : undefined;
    this.source = source;
    this.innerStart = 0;
    this.innerEnd = 0;
  }
  hasAttribute(name) {
    return this.attributes.some((a) => a.name === name);
  }
  getAttribute(name) {
    const found = this.attributes.find((a) => a.name === name);
    return found ? found.value : null;
  }
  get innerHTML() {
    return this.source.slice(this.innerStart, this.innerEnd);
  }
  get textContent() {
    let text = "";
    for (const child of this.childNodes) if (child.nodeType !== COMMENT) text += child.textContent;
    return text;
  }
  get value() {
    return this.localName === "textarea" ? this.textContent : (this.getAttribute("value") ?? "");
  }
  /** Supports a comma-separated list of tag names, which is all the runtime asks. */
  closest(selector) {
    const names = selector.split(",").map((s) => s.trim());
    for (let node = this; node; node = node.parentNode) if (names.includes(node.localName)) return node;
    return null;
  }
}

function isSpace(ch) {
  return ch === " " || ch === "\n" || ch === "\t" || ch === "\r" || ch === "\f";
}

function readStartTag(html, lt) {
  let i = lt + 1;
  const nameStart = i;
  while (i < html.length && !isSpace(html[i]) && html[i] !== ">" && html[i] !== "/") i++;
  const localName = html.slice(nameStart, i);
  const attributes = [];
  let selfClosing = false;
  while (i < html.length) {
    while (i < html.length && isSpace(html[i])) i++;
    if (html[i] === ">") {
      i++;
      break;
    }
    if (html[i] === "/" && html[i + 1] === ">") {
      selfClosing = true;
      i += 2;
      break;
    }
    if (html[i] === "/") {
      i++;
      continue;
    }
    const attrStart = i;
    while (i < html.length && !isSpace(html[i]) && html[i] !== "=" && html[i] !== ">" && html[i] !== "/") i++;
    const name = html.slice(attrStart, i);
    while (i < html.length && isSpace(html[i])) i++;
    let value = "";
    if (html[i] === "=") {
      i++;
      while (i < html.length && isSpace(html[i])) i++;
      const quote = html[i];
      if (quote === '"' || quote === "'") {
        const close = html.indexOf(quote, i + 1);
        const end = close === -1 ? html.length : close;
        value = decodeEntities(html.slice(i + 1, end));
        i = end + 1;
      } else {
        const valueStart = i;
        while (i < html.length && !isSpace(html[i]) && html[i] !== ">") i++;
        value = decodeEntities(html.slice(valueStart, i));
      }
    }
    if (name && !attributes.some((a) => a.name === name)) attributes.push({ name, value });
  }
  return { localName, attributes, end: i, selfClosing };
}

function findEndTag(html, localName, from) {
  const re = new RegExp(`</${localName.replace(/[^A-Za-z0-9-]/g, "")}(?=[\\s/>])`, "gi");
  re.lastIndex = from;
  const found = re.exec(html);
  return found ? found.index : html.length;
}

/** Parses an HTML fragment (the inside of <body>) into DOM-like nodes. */
export function parseHtmlFragment(html) {
  const root = [];
  const open = [];
  const top = () => open[open.length - 1] ?? null;
  const siblings = () => {
    const parent = top();
    if (!parent) return root;
    return parent.content ? parent.content.childNodes : parent.childNodes;
  };
  const append = (node) => {
    node.parentNode = top();
    siblings().push(node);
  };
  const appendText = (raw) => {
    if (!raw) return;
    const list = siblings();
    const last = list[list.length - 1];
    const data = decodeEntities(raw);
    if (last && last.nodeType === TEXT) last.data += data;
    else append(new TextNode(data));
  };

  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      appendText(html.slice(i));
      break;
    }
    if (lt > i) appendText(html.slice(i, lt));
    if (html.startsWith("<!--", lt)) {
      const close = html.indexOf("-->", lt + 4);
      const end = close === -1 ? html.length : close;
      append(new CommentNode(html.slice(lt + 4, end)));
      i = close === -1 ? html.length : close + 3;
      continue;
    }
    if (html[lt + 1] === "/") {
      const close = html.indexOf(">", lt + 2);
      const localName = html.slice(lt + 2, close === -1 ? html.length : close).trim();
      const at = open.findLastIndex((el) => el.localName === localName);
      if (at !== -1) {
        for (let k = open.length - 1; k >= at; k--) open[k].innerEnd = lt;
        open.length = at;
      }
      i = close === -1 ? html.length : close + 1;
      continue;
    }
    if (html[lt + 1] === "!" || html[lt + 1] === "?") {
      const close = html.indexOf(">", lt);
      i = close === -1 ? html.length : close + 1;
      continue;
    }
    if (!/[A-Za-z]/.test(html[lt + 1] ?? "")) {
      appendText("<");
      i = lt + 1;
      continue;
    }
    const { localName, attributes, end, selfClosing } = readStartTag(html, lt);
    const el = new ElementNode(localName, attributes, html);
    append(el);
    el.innerStart = end;
    el.innerEnd = end;
    i = end;
    if (selfClosing || VOID_TAGS.has(localName)) continue;
    if (RAW_TEXT_TAGS.has(localName) || ESCAPABLE_RAW_TEXT_TAGS.has(localName)) {
      const closeAt = findEndTag(html, localName, i);
      const text = html.slice(i, closeAt);
      if (text) {
        const node = new TextNode(ESCAPABLE_RAW_TEXT_TAGS.has(localName) ? decodeEntities(text) : text);
        node.parentNode = el;
        el.childNodes.push(node);
      }
      el.innerEnd = closeAt;
      const gt = html.indexOf(">", closeAt);
      i = gt === -1 ? html.length : gt + 1;
      continue;
    }
    open.push(el);
  }
  for (const el of open) el.innerEnd = html.length;
  return root;
}
