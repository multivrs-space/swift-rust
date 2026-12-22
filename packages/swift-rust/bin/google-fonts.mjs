import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const GOOGLE_FONT_FILES_PREFIX = "/_swift-rust/fonts/google/";

const CSS_ENDPOINT = "https://fonts.googleapis.com/css2";
const FONT_FILE_ORIGIN = "https://fonts.gstatic.com/";
// Google picks the font format from the user agent; a current browser gets woff2.
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
const CSS_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;
const CACHE_VERSION = 2;

// The API rejects a range wider than the family's own axis, and there is no
// supported endpoint that lists axes, so the widest accepted range wins.
const VARIABLE_RANGES = [
  "100..900", "200..900", "300..900", "100..800", "200..800", "300..800", "400..900", "400..800",
  "100..700", "200..700", "300..700", "400..700",
  "100..400", "300..400",
];
const STATIC_WEIGHTS = [400, 500, 600, 700];

const hash = (value) => createHash("sha256").update(value).digest("hex").slice(0, 12);
const slug = (family) => family.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function familyQuery(family, weights, italic, display) {
  const name = encodeURIComponent(family).replace(/%20/g, "+");
  const axis = !weights
    ? ""
    : italic
      ? `:ital,wght@${[0, 1].flatMap((i) => weights.map((w) => `${i},${w}`)).join(";")}`
      : `:wght@${weights.join(";")}`;
  return `${CSS_ENDPOINT}?family=${name}${axis}&display=${display}`;
}

function normalizeOptions(options = {}) {
  const list = (value) => (value === undefined ? [] : Array.isArray(value) ? value : [value]);
  const weights = list(options.weight)
    .filter((weight) => weight !== "variable")
    .map(Number)
    .filter((weight) => weight >= 1 && weight <= 1000)
    .sort((a, b) => a - b);
  const display = ["auto", "block", "swap", "fallback", "optional"].includes(options.display)
    ? options.display
    : "swap";
  return {
    weights: [...new Set(weights)],
    italic: list(options.style).includes("italic"),
    display,
    preload: options.preload !== false ? list(options.subsets) : [],
  };
}

/**
 * Serves Google Fonts from the app's own origin. The CSS is fetched once and
 * cached under `cacheDir`; font files download when first requested. Browsers
 * never contact Google.
 */
export function createGoogleFonts({ cacheDir, fetchImpl = globalThis.fetch }) {
  const styles = new Map();
  const files = new Map();
  const downloads = new Map();

  async function request(url) {
    const response = await fetchImpl(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return response;
  }

  async function fetchCss(url) {
    const response = await request(url);
    if (response.ok) return await response.text();
    if (response.status === 400 || response.status === 404) return null;
    throw new Error(`Google Fonts answered ${response.status}`);
  }

  async function fetchFamilyCss(family, { weights, italic, display }) {
    const attempt = (list) => fetchCss(familyQuery(family, list, italic, display));
    if (weights.length) {
      const css = await attempt(weights);
      if (css) return css;
      const separate = await Promise.all(weights.map((weight) => attempt([weight])));
      if (separate.some(Boolean)) return separate.filter(Boolean).join("\n");
    } else {
      const ranges = await Promise.all(VARIABLE_RANGES.map((range) => attempt([range])));
      const widest = ranges.find(Boolean);
      if (widest) return widest;
      const separate = await Promise.all(STATIC_WEIGHTS.map((weight) => attempt([weight])));
      if (separate.some(Boolean)) return separate.filter(Boolean).join("\n");
    }
    if (italic) return fetchFamilyCss(family, { weights, italic: false, display });
    return fetchCss(familyQuery(family, null, false, display));
  }

  function localize(family, css) {
    const sources = {};
    const localized = css.replace(/url\((['"]?)(https:[^)'"]+)\1\)/g, (match, _quote, url) => {
      if (!url.startsWith(FONT_FILE_ORIGIN)) return match;
      const extension = /\.(woff2|woff|ttf|otf)$/.exec(url)?.[1] ?? "woff2";
      const name = `${slug(family)}-${hash(url)}.${extension}`;
      sources[name] = url;
      return `url(${GOOGLE_FONT_FILES_PREFIX}${name})`;
    });
    return { css: localized, sources };
  }

  function preloads(css, subsets) {
    const out = new Set();
    for (const subset of subsets) {
      const faces = css.split("/* ").filter((block) => block.startsWith(`${subset} */`));
      const urls = new Set(faces.map((face) => /url\(([^)]+)\)/.exec(face)?.[1]).filter(Boolean));
      if (urls.size === 1) out.add([...urls][0]);
    }
    return [...out];
  }

  async function loadFamily(family, options) {
    const normalized = normalizeOptions(options);
    const { preload, ...variant } = normalized;
    const key = `${slug(family)}-${hash(JSON.stringify([CACHE_VERSION, family, variant]))}`;
    if (!styles.has(key)) {
      const pending = (async () => {
        const cacheFile = join(cacheDir, `${key}.json`);
        let cached = null;
        try {
          cached = JSON.parse(readFileSync(cacheFile, "utf8"));
        } catch {}
        if (cached && Date.now() - statSync(cacheFile).mtimeMs < CSS_MAX_AGE_MS) return cached;
        try {
          const css = await fetchFamilyCss(family, variant);
          if (!css) throw new Error(`Google Fonts has no family named "${family}"`);
          const entry = localize(family, css);
          mkdirSync(cacheDir, { recursive: true });
          writeFileSync(cacheFile, JSON.stringify(entry));
          return entry;
        } catch (error) {
          if (cached) return cached;
          throw error;
        }
      })();
      styles.set(key, pending);
      pending.catch(() => styles.delete(key));
    }
    const entry = await styles.get(key);
    for (const [name, url] of Object.entries(entry.sources)) files.set(name, url);
    return { css: entry.css, preload: preloads(entry.css, preload) };
  }

  /** The bytes of a localized font file, or null when the name is unknown. */
  async function readFont(name) {
    const url = files.get(name);
    if (!url) return null;
    const path = join(cacheDir, name);
    if (existsSync(path)) return readFileSync(path);
    if (!downloads.has(name)) {
      downloads.set(
        name,
        (async () => {
          const response = await request(url);
          if (!response.ok) throw new Error(`Could not download ${url} (${response.status})`);
          const bytes = Buffer.from(await response.arrayBuffer());
          mkdirSync(cacheDir, { recursive: true });
          writeFileSync(path, bytes);
          return bytes;
        })().finally(() => downloads.delete(name)),
      );
    }
    return await downloads.get(name);
  }

  return { loadFamily, readFont, fileNames: () => [...files.keys()].sort() };
}
