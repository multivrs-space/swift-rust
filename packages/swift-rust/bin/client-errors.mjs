// Explains errors that happen in the browser: finds the project file and line
// behind a bundled stack, and says what React's warnings mean in plain words.
import { readFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import { diagnose, parseStack } from "./diagnostics.mjs";

const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const DIGITS = new Map([...BASE64].map((char, value) => [char, value]));

/** Source map segments of each generated line: [column, source, line, column]. */
function decodeMappings(mappings) {
  let source = 0;
  let line = 0;
  let column = 0;
  return mappings.split(";").map((row) => {
    let generated = 0;
    const segments = [];
    for (const part of row.split(",")) {
      const values = [];
      let value = 0;
      let shift = 0;
      for (const char of part) {
        const digit = DIGITS.get(char) ?? 0;
        value |= (digit & 31) << shift;
        shift += 5;
        if (digit & 32) continue;
        values.push(value & 1 ? -(value >> 1) : value >> 1);
        value = 0;
        shift = 0;
      }
      if (!values.length) continue;
      generated += values[0];
      if (values.length < 4) continue;
      source += values[1];
      line += values[2];
      column += values[3];
      segments.push([generated, source, line, column]);
    }
    return segments;
  });
}

const decoded = new WeakMap();

function originalPosition(map, line, column) {
  let rows = decoded.get(map);
  if (!rows) decoded.set(map, (rows = decodeMappings(map.mappings)));
  let found = null;
  for (const segment of rows[line - 1] ?? []) {
    if (segment[0] > column - 1) break;
    found = segment;
  }
  return found && { source: map.sources[found[1]], line: found[2] + 1, column: found[3] + 1 };
}

/** Chrome writes `at fn (url:1:2)`; Firefox and Safari write `fn@url:1:2`. */
function browserFrames(stack) {
  return String(stack || "")
    .split("\n")
    .map((raw) => {
      const line = raw.trim();
      const match = line.match(/^at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?$/) || line.match(/^(.*?)@(.+?):(\d+):(\d+)$/);
      return match && { fn: match[1] || "<anonymous>", url: match[2], line: Number(match[3]), column: Number(match[4]) };
    })
    .filter(Boolean);
}

const isProjectFile = (file, cwd) => {
  const rel = relative(cwd, file);
  return Boolean(rel) && !rel.startsWith("..") && !rel.split(sep).includes("node_modules");
};

/** The frames of a browser stack that are in the project's own files. */
export function projectStack(stack, { cwd, mapFor }) {
  const out = [];
  for (const frame of browserFrames(stack)) {
    const map = mapFor(frame.url);
    const at = map && originalPosition(map, frame.line, frame.column);
    if (!at) continue;
    const file = resolve(process.cwd(), at.source);
    if (isProjectFile(file, cwd)) out.push(`    at ${frame.fn.replace(/(\w)\d+$/, "$1")} (${file}:${at.line}:${at.column})`);
  }
  return out.join("\n");
}

function read(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

const cut = (text, max = 140) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

const WRAPPERS = /^(?:SrIsland|SrSlot\w*|Suspense|Fragment|Island|ErrorBoundary|SegmentError\w*|StrictMode|Provider|Context\w*)$/;

/**
 * The first difference in React's hydration message: `-` lines are what the
 * server sent, `+` lines are what the browser drew.
 */
export function readHydrationDiff(message) {
  const open = [];
  const server = [];
  const browser = [];
  let where = null;
  for (const raw of String(message).split("\n")) {
    const row = raw.match(/^([+-]?)(\s*)(\S.*)$/);
    if (!row) continue;
    const [, sign, space, text] = row;
    const depth = sign.length + space.length;
    if (sign && (where || open.length)) {
      if (!where) where = open.filter((item) => item.depth < depth).map((item) => item.name);
      (sign === "-" ? server : browser).push(text.trim());
      continue;
    }
    if (where) break;
    const tag = text.match(/^<([A-Za-z][\w.:-]*)/);
    if (!tag) continue;
    while (open.length && open.at(-1).depth >= depth) open.pop();
    open.push({ depth, name: tag[1] });
  }
  if (!where) return null;
  const names = [...where].reverse();
  const components = names.filter((name) => /^[A-Z]/.test(name)).map((name) => name.replace(/(\D)\d+$/, "$1"));
  return {
    server: server.join(" "),
    browser: browser.join(" "),
    tag: names.find((name) => /^[a-z]/.test(name)) ?? null,
    components: components.filter((name) => !WRAPPERS.test(name)),
  };
}

const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The lines of a component, in the first project file that declares it. */
function findComponent(names, files) {
  for (const name of names) {
    const declared = new RegExp(`^(?:export\\s+)?(?:default\\s+)?(?:async\\s+)?(?:function|const|let|var|class)\\s+${escapeRe(name)}\\b`);
    for (const file of files) {
      const source = read(file);
      if (!source?.includes(name)) continue;
      const lines = source.split("\n");
      const start = lines.findIndex((line) => declared.test(line));
      if (start === -1) continue;
      const length = lines.slice(start + 1).findIndex((line) => /^(?:export|function|const|let|class|async)\b/.test(line));
      return { name, file, lines, start, end: length === -1 ? lines.length : start + 1 + length };
    }
  }
  return null;
}

const CAUSES = [
  {
    test: /\bMath\.random\(\)|\brandomUUID\(\)/,
    label: "a new random value every time",
    note: "a random value is different on the server and in the browser",
    help: "create the value in `useEffect` and keep it in state. For an `id`, use React's `useId()`",
  },
  {
    test: /\bDate\.now\(\)|\bnew Date\(\)|\bperformance\.now\(\)/,
    label: "the time has moved on when the browser runs this",
    note: "the current time is different on the server and in the browser",
    help: "read the time in `useEffect` and keep it in state, or read it on the server and pass it as a prop",
  },
  {
    test: /\btypeof (?:window|document|navigator)\b/,
    label: "gives a different answer in the browser",
    note: "this check is false on the server and true in the browser, so each draws something else",
    help: "draw the same thing in both at first, then change it in `useEffect`",
  },
  {
    test: /\b(?:localStorage|sessionStorage|matchMedia|innerWidth|innerHeight|navigator\.\w+)\b/,
    label: "only the browser knows this",
    note: "the server can't read the browser's storage, language or window size",
    help: "start with a default, then read the real value in `useEffect` and keep it in state",
  },
  {
    test: /\.toLocale(?:Date|Time)?String\(\s*(?:\)|undefined)|new Intl\.\w+\(\s*(?:\)|undefined)/,
    label: "uses the language and time zone of whoever runs it",
    note: "the server and the visitor can have a different language or time zone",
    help: 'name them both, such as `date.toLocaleString("en-GB", { timeZone: "UTC" })`',
  },
];

const EXTENSION = /\b(?:data-gr-|data-gramm|data-new-gr-|cz-shortcut-listen|data-darkreader|data-lt-installed|data-1p-|data-lastpass|bis_skin_checked|__processed_|data-lp)/;

/** The line in the component that draws the element, when only one fits. */
function elementLine(found, tag, browser) {
  if (!tag) return null;
  const words = [...new Set(browser.match(/[\w-]{4,}/g) ?? [])].filter((word) => word !== "className");
  const opening = new RegExp(`<${escapeRe(tag)}\\b`);
  let best = null;
  let tied = false;
  for (let at = found.start; at < found.end; at++) {
    if (!opening.test(found.lines[at])) continue;
    const near = found.lines.slice(at, at + 10).join("\n");
    const score = words.filter((word) => near.includes(word)).length;
    if (!best || score > best.score) {
      best = { at, score };
      tied = false;
    } else if (score === best.score) tied = true;
  }
  return best && !(tied && best.score === 0) ? best.at : null;
}

const place = (found, at, pattern) => {
  const text = found.lines[at];
  const match = pattern ? text.match(pattern) : null;
  const start = match ? match.index : text.search(/\S/);
  return { absFile: found.file, line: at + 1, column: start + 1, length: match ? match[0].length : 0 };
};

function hydration(message, stack, files) {
  const diff = readHydrationDiff(message);
  const spec = { code: "SR0133", kind: "hydration", message, helps: [], notes: [] };
  if (diff && EXTENSION.test(`${diff.server} ${diff.browser}`)) {
    return {
      ...spec,
      severity: "warning",
      title: "a browser extension changed this page before React started",
      notes: [`it added ${tick(cut(diff.server || diff.browser))}`],
      helps: [{ message: "nothing in your code is wrong. Open the page in a private window to check" }],
    };
  }

  const found = diff && findComponent(diff.components, files);
  const name = found?.name ?? diff?.components[0];
  spec.title = name
    ? `${tick(name)} drew something different on the server and in the browser`
    : "part of this page is different on the server and in the browser";
  if (diff) {
    spec.notes.push(`the server sent: ${diff.server ? tick(cut(diff.server)) : "nothing here"}`);
    spec.notes.push(`the browser drew: ${diff.browser ? tick(cut(diff.browser)) : "nothing here"}`);
  }
  spec.notes.push("both have to draw the same thing the first time, so that React can take over the page");

  if (diff && onlyIdsDiffer(diff)) {
    if (found) {
      spec.location = place(found, elementLine(found, diff.tag, diff.browser) ?? found.start);
      spec.label = "this id";
    }
    return {
      ...spec,
      title: `an id in ${name ? tick(name) : "a component"} is different on the server and in the browser`,
      notes: [
        ...spec.notes,
        "only the ids from `useId()` differ. Everything else is the same",
        "swift-rust can number these ids in another way on the server than in the browser. That is a fault in swift-rust, not in your component",
      ],
      helps: [
        { message: "there is nothing to change here, unless something above this component is drawn on one side only" },
      ],
    };
  }

  if (found) {
    for (let at = found.start; at < found.end; at++) {
      const cause = CAUSES.find((item) => item.test.test(found.lines[at]));
      if (!cause || /^\s*(?:\/\/|\*)/.test(found.lines[at]) || insideEffect(found, at)) continue;
      return {
        ...spec,
        location: place(found, at, cause.test),
        label: cause.label,
        notes: [...spec.notes, cause.note],
        helps: [{ message: cause.help }],
      };
    }
    const at = elementLine(found, diff.tag, diff.browser);
    spec.location = place(found, at ?? found.start);
    spec.label = at === null ? "this component" : "drawn here";
  } else if (stack) {
    const frame = parseStack(stack)[0];
    if (frame) spec.location = { absFile: frame.file, line: frame.line, column: frame.column };
  }

  spec.helps.push(
    { message: "if you changed this file a moment ago, reload the page. The server may have sent the version from before" },
    { message: "look for a value that changes: the time, a random number, the window, or saved settings. Read it in `useEffect`" },
    { message: "if the difference is meant to be there, add `suppressHydrationWarning` to the element" },
  );
  return spec;
}

const REACT_ID = /_[Rr]_[0-9a-z]*_?|«[Rr]?[0-9a-z]*»|:[Rr][0-9a-z]*:/g;

/** Whether both sides are the same apart from what React's `useId()` made. */
function onlyIdsDiffer({ server, browser }) {
  const plain = (text) => text.replace(REACT_ID, "id");
  return server !== browser && plain(server) === plain(browser) && plain(server) !== server;
}

/** Effects and event handlers only run in the browser, so they can't cause a mismatch. */
function insideEffect(found, at) {
  const indent = (line) => line.search(/\S/);
  let limit = indent(found.lines[at]);
  if (/\buseEffect\(|\buseLayoutEffect\(|\bon[A-Z]\w*=\{/.test(found.lines[at])) return true;
  for (let up = at - 1; up > found.start; up--) {
    const line = found.lines[up];
    if (!line.trim() || indent(line) >= limit) continue;
    limit = indent(line);
    if (/\buse(?:Layout|Insertion)?Effect\(|\buseCallback\(|\bon[A-Z]\w*=\{|=>\s*\{$|^\s*(?:async\s+)?function\b/.test(line)) return true;
  }
  return false;
}

const tick = (text) => `\`${String(text).replace(/`/g, "'")}\``;

/** React's development warnings, in plain words. */
const WARNINGS = [
  {
    test: /Each child in a list should have a unique "key" prop/,
    build: (message) => {
      const parent = message.match(/render method of `([^`]+)`/)?.[1];
      return {
        code: "SR0156",
        title: `each item in a list needs a ${tick("key")}${parent ? `, in ${tick(parent)}` : ""}`,
        label: "this item has no `key`",
        notes: ["React uses it to tell the items apart when the list changes"],
        helps: [{ message: "add something that is unique to the item, not its position", snippet: "{items.map((item) => <li key={item.id}>{item.name}</li>)}" }],
      };
    },
  },
  {
    test: /cannot (?:be a descendant of|contain a nested|be a child of)|validateDOMNesting/,
    build: (message) => {
      const [inner, outer] = [...message.matchAll(/<(\w+)>/g)].map((match) => match[1]);
      const nested = /cannot contain a nested/.test(message);
      const child = nested ? outer : inner;
      const parent = nested ? inner : outer;
      return {
        code: "SR0133",
        kind: "hydration",
        title: child && parent ? `${tick(`<${child}>`)} can't go inside ${tick(`<${parent}>`)}` : "these elements can't go inside each other",
        label: "this element",
        notes: ["the browser moves it somewhere else, so the page no longer matches what React expects"],
        helps: [
          { message: parent === "p" ? "use a `<div>` instead of the `<p>` around it" : parent === "a" || parent === "button" ? `put them beside each other, or make one of them a ${tick("<span>")}` : "change one of the two elements" },
        ],
      };
    },
  },
  {
    test: /Cannot update a component .* while rendering a different component/s,
    build: (message) => {
      const [, updated, during] = message.match(/\(`([^`]+)`\) while rendering a different component \(`([^`]+)`\)/) ?? [];
      return {
        code: "SR0156",
        title: updated ? `${tick(during)} changes the state of ${tick(updated)} while it is being drawn` : "a component changes another one's state while it is being drawn",
        label: "called here",
        helps: [{ message: "move the call into an event handler or `useEffect`" }],
      };
    },
  },
  {
    test: /changing an? (?:un)?controlled input to be (?:un)?controlled/,
    build: () => ({
      code: "SR0156",
      title: "an input's `value` started as `undefined` and was set later, or the other way round",
      label: "this input",
      helps: [{ message: "give it a value from the start, such as an empty string", snippet: 'const [name, setName] = useState("");' }],
    }),
  },
  {
    test: /You provided a `(?:value|checked)` prop to a form field without an `onChange` handler/,
    build: () => ({
      code: "SR0156",
      title: "nobody can type in this field: it has a `value` but no `onChange`",
      label: "this field",
      helps: [{ message: "add `onChange`, or use `defaultValue` to only set what it starts with" }],
    }),
  },
  {
    test: /Maximum update depth exceeded/,
    build: () => ({
      code: "SR0156",
      title: "a component keeps updating itself without end",
      label: "updated here",
      notes: ["it changes state each time it is drawn, which draws it again"],
      helps: [{ message: "give `useEffect` a list of values to watch, and don't put an object or array made during drawing in that list" }],
    }),
  },
  {
    test: /React has detected a change in the order of Hooks|Rendered (?:more|fewer) hooks than/,
    build: (message) => {
      const name = message.match(/called by (\w+)/)?.[1];
      return {
        code: "SR0132",
        title: `${name ? tick(name) : "a component"} calls its hooks in a different order each time`,
        label: "this hook",
        helps: [{ message: "call every hook at the top of the component, before any `if` or `return`" }],
      };
    },
  },
  {
    test: /React does not recognize the `[^`]+` prop on a DOM element|Invalid DOM property `|Received `(?:true|false)` for a non-boolean attribute/,
    build: (message) => {
      const [name, instead] = [...message.matchAll(/`([^`]+)`/g)].map((match) => match[1]).filter((word) => !/^(?:true|false)$/.test(word));
      return {
        code: "SR0156",
        severity: "warning",
        title: instead && /Invalid DOM property/.test(message) ? `React writes ${tick(name)} as ${tick(instead)}` : `HTML elements have no ${tick(name ?? "such")} attribute`,
        label: "passed to this element",
        helps: [{ message: /Invalid DOM property/.test(message) && instead ? `write ${tick(instead)}` : "take it out of the props before you spread them onto the element" }],
      };
    },
  },
];

/**
 * Turns what the browser reported into a diagnostic, or `null` when it is a
 * message the app logged for itself. `files` are the project files that are
 * sent to the browser, and `mapFor(url)` is the source map of a script.
 */
export function diagnoseClientError(report, { cwd, files = [], mapFor }) {
  const message = String(report.message ?? "").slice(0, 60_000);
  const own = projectStack(report.stack, { cwd, mapFor });
  const owner = projectStack(report.owner, { cwd, mapFor });
  const page = /^\/[^\s]{0,200}$/.test(report.page ?? "") ? `, on ${report.page}` : "";
  const options = { cwd, context: `in the browser${page}` };
  const explain = (spec, stack) => {
    if (!spec.location) {
      const frame = parseStack(stack)[0];
      if (frame) spec.location = { absFile: frame.file, line: frame.line, column: frame.column };
    }
    const absFile = spec.location?.absFile;
    const diagnostic = diagnose({ diagnostic: { message, ...spec }, message, stack: stack && `${stack}` }, options);
    if (absFile && !isProjectFile(absFile, cwd)) diagnostic.location = null;
    return diagnostic;
  };

  for (const warning of WARNINGS) if (warning.test.test(message)) return explain(warning.build(message), owner || own);
  if (/hydrat|did(?:n't| not) match the client|server rendered (?:text|HTML)/i.test(message)) {
    return explain(hydration(message, owner || own, files), owner || own);
  }
  if (report.kind === "console") return null;
  return diagnose({ name: report.name || "Error", message, stack: own || owner }, options);
}
