import type { FontOptions, LoadedFont } from "./index.js";
import { normalizeClassName } from "./index.js";

export interface LocalFontSource {
  path: string;
  weight?: string | number;
  style?: "normal" | "italic";
  format?: "woff2" | "woff" | "truetype" | "opentype" | "embedded-opentype";
}

export interface LocalFontOptions extends FontOptions {
  src: string | LocalFontSource | Array<string | LocalFontSource>;
  declarations?: Array<{ prop: string; value: string }>;
  family?: string;
}

type BrowserStyleElement = {
  textContent?: string | null;
  setAttribute(name: string, value: string): void;
};

type BrowserDocument = {
  head?: { appendChild(node: BrowserStyleElement): void };
  createElement(tagName: string): BrowserStyleElement;
  querySelector(selector: string): BrowserStyleElement | null;
};

function toSource(input: string | LocalFontSource): LocalFontSource {
  if (typeof input === "string") {
    const format = inferFormat(input);
    return { path: input, format, weight: 400, style: "normal" };
  }
  return { format: "woff2", weight: 400, style: "normal", ...input };
}

function inferFormat(path: string): LocalFontSource["format"] {
  const ext = path.split(".").pop()?.toLowerCase();
  if (ext === "woff2") return "woff2";
  if (ext === "woff") return "woff";
  if (ext === "ttf") return "truetype";
  if (ext === "otf") return "opentype";
  if (ext === "eot") return "embedded-opentype";
  return "woff2";
}

function _buildFaceDecl(source: LocalFontSource): string {
  const format = source.format ?? inferFormat(source.path);
  return `url("${source.path}") format("${format}")`;
}

function localFamilyCss(
  family: string,
  className: string,
  sources: ReadonlyArray<LocalFontSource>,
  display: FontOptions["display"] = "swap",
  declarations: LocalFontOptions["declarations"] = [],
): string {
  const faces = sources
    .map(
      (source) => `@font-face {
  font-family: "${family}";
  src: ${_buildFaceDecl(source)};
  font-weight: ${source.weight ?? 400};
  font-style: ${source.style ?? "normal"};
  font-display: ${display};
${declarations.map(({ prop, value }) => `  ${prop}: ${value};`).join("\n")}
}`,
    )
    .join("\n");
  const value = `'${family}', system-ui, sans-serif`;
  return `${faces}
.${className}{font-family:${value}}.${className}_variable{--font-${className
    .replace(/^__swift_rust_font_/, "")
    .replace(/_/g, "-")}:${value}}`;
}

function registerLocalFontCss(key: string, css: string): void {
  const globals = globalThis as unknown as {
    __SR_LOCAL_FONT_CSS__?: Set<string>;
    document?: BrowserDocument;
  };
  if (!globals.__SR_LOCAL_FONT_CSS__) globals.__SR_LOCAL_FONT_CSS__ = new Set<string>();
  globals.__SR_LOCAL_FONT_CSS__.add(css);
  const doc = globals.document;
  if (!doc?.head || doc.querySelector(`style[data-swift-rust-local-font="${key}"]`)) return;
  const style = doc.createElement("style");
  style.textContent = css;
  style.setAttribute("data-swift-rust-local-font", key);
  doc.head.appendChild(style);
}

export function localFont(options: LocalFontOptions): LoadedFont {
  const sources = Array.isArray(options.src) ? options.src : [options.src];
  const parsed = sources.map(toSource);
  const first = parsed[0];
  if (!first) throw new Error("localFont: at least one src is required");
  const family =
    options.family ??
    first.path
      .split("/")
      .pop()
      ?.replace(/\.[^.]+$/, "")
      ?.replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) ??
    "LocalFont";

  const className = normalizeClassName(family);
  registerLocalFontCss(
    className,
    localFamilyCss(family, className, parsed, options.display, options.declarations),
  );

  return {
    className,
    style: { fontFamily: `'${family}'` },
    variable: options.variable ? `${className}_variable` : undefined,
  };
}
