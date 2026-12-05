// Next.js-compatible route metadata, shared by the dev server and production
// route handlers: the `metadata` / `generateMetadata` and `viewport` /
// `generateViewport` exports of layouts and pages, resolved outer → inner and
// rendered as <head> tags.
//
// The tags render between two comments so a captured head can drop them and
// client navigation can swap them as a block:
//
//   <!--sr:meta--><title>…</title><meta name="description" …/>…<!--/sr:meta-->

export const METADATA_START = "<!--sr:meta-->";
export const METADATA_END = "<!--/sr:meta-->";
const METADATA_BLOCK = /<!--sr:meta-->[\s\S]*?<!--\/sr:meta-->/g;

const esc = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const list = (value) => (value == null ? [] : Array.isArray(value) ? value : [value]);

// ── resolution ──────────────────────────────────────────────────────────────

// A segment's title template applies to the segments below it, never to its
// own title; a plain string title clears it for deeper segments (as in Next.js).
function resolveTitle(title, template) {
  const fill = (text) => (template && text != null ? template.replace("%s", text) : text);
  if (typeof title === "string") return { absolute: fill(title), template: null };
  if (!title || typeof title !== "object") return { absolute: undefined, template: null };
  let absolute;
  if ("default" in title) absolute = fill(title.default);
  if (title.absolute) absolute = title.absolute;
  return { absolute, template: title.template ?? null };
}

// Fields a child segment replaces wholesale (Next.js doesn't deep-merge them).
const REPLACED = [
  "description",
  "applicationName",
  "generator",
  "referrer",
  "keywords",
  "authors",
  "creator",
  "publisher",
  "category",
  "classification",
  "robots",
  "alternates",
  "icons",
  "manifest",
  "verification",
  "appleWebApp",
  "formatDetection",
  "archives",
  "assets",
  "bookmarks",
  "other",
  // Deprecated here in favor of the viewport export, still honored.
  "themeColor",
  "colorScheme",
];

/** Merges metadata objects, outermost layout first, page last. */
export function resolveMetadata(entries) {
  const out = {};
  const templates = { title: null, openGraph: null, twitter: null };
  for (const m of entries || []) {
    if (!m || typeof m !== "object") continue;
    if (m.metadataBase !== undefined) out.metadataBase = m.metadataBase;
    if (m.title != null) {
      const r = resolveTitle(m.title, templates.title);
      out.title = r.absolute;
      templates.title = r.template;
    }
    for (const key of REPLACED) if (m[key] !== undefined) out[key] = m[key];
    if (m.openGraph !== undefined) {
      const og = m.openGraph ? { ...m.openGraph } : null;
      if (og && og.title != null) {
        const r = resolveTitle(og.title, templates.openGraph);
        og.title = r.absolute;
        templates.openGraph = r.template;
      }
      out.openGraph = og;
    }
    if (m.twitter !== undefined) {
      const tw = m.twitter ? { ...m.twitter } : null;
      if (tw && tw.title != null) {
        const r = resolveTitle(tw.title, templates.twitter);
        tw.title = r.absolute;
        templates.twitter = r.template;
      }
      out.twitter = tw;
    }
  }
  // Twitter cards fall back to the Open Graph title, description and images.
  if (out.openGraph) {
    const tw = out.twitter || {};
    const filled = { ...tw };
    if (filled.title == null && out.openGraph.title != null) filled.title = out.openGraph.title;
    if (filled.description == null) filled.description = out.openGraph.description ?? out.description;
    if (filled.images == null && out.openGraph.images != null) filled.images = out.openGraph.images;
    if (Object.keys(filled).some((k) => filled[k] != null)) out.twitter = filled;
  }
  return out;
}

/** Merges viewport objects, outermost layout first, page last. */
export function resolveViewport(entries) {
  const out = {};
  for (const v of entries || []) if (v && typeof v === "object") Object.assign(out, v);
  return out;
}

/**
 * Reads metadata and viewport from route modules (layouts outermost first,
 * then the page). `generateMetadata` gets the route props and, like Next.js,
 * a promise of the metadata resolved so far.
 */
export async function collectRouteMetadata(mods, props, onError) {
  const metas = [];
  const viewports = [];
  for (const mod of mods || []) {
    if (!mod) continue;
    try {
      if (typeof mod.generateMetadata === "function") {
        metas.push(await mod.generateMetadata(props, Promise.resolve(resolveMetadata(metas))));
      } else if (mod.metadata) {
        metas.push(mod.metadata);
      }
      if (typeof mod.generateViewport === "function") viewports.push(await mod.generateViewport(props));
      else if (mod.viewport) viewports.push(mod.viewport);
    } catch (err) {
      if (typeof onError === "function") onError(err);
      else throw err;
    }
  }
  return { metadata: resolveMetadata(metas), viewport: resolveViewport(viewports) };
}

// ── rendering ───────────────────────────────────────────────────────────────

function baseOf(metadataBase) {
  if (!metadataBase) return null;
  try {
    return new URL(metadataBase instanceof URL ? metadataBase.href : String(metadataBase));
  } catch {
    return null;
  }
}

function hrefOf(value) {
  if (value == null) return null;
  if (value instanceof URL) return value.href;
  if (typeof value === "object") return hrefOf(value.url);
  return String(value);
}

// Relative URLs resolve against metadataBase; the site root renders as the
// bare origin, as Next.js does for canonical and og:url.
function absolute(value, base, { page = false } = {}) {
  const href = hrefOf(value);
  if (href == null) return null;
  if (!base || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//")) return href;
  try {
    const path = href.startsWith("/") ? `${base.pathname.replace(/\/$/, "")}${href}` : href;
    const url = new URL(path, base);
    if (page && url.pathname === "/" && !url.search && !url.hash) return url.origin;
    return url.href;
  } catch {
    return href;
  }
}

const meta = (attr, key, content) =>
  content == null || content === "" ? "" : `<meta ${attr}="${esc(key)}" content="${esc(content)}" />`;
const name = (key, content) => meta("name", key, content);
const property = (key, content) => meta("property", key, content);
const link = (attrs) =>
  `<link ${Object.entries(attrs)
    .filter(([, v]) => v != null && v !== "")
    .map(([k, v]) => `${k}="${esc(v)}"`)
    .join(" ")} />`;

const ROBOTS_KEYS = [
  "noarchive",
  "nosnippet",
  "noimageindex",
  "nocache",
  "notranslate",
  "indexifembedded",
  "nositelinkssearchbox",
  "unavailable_after",
  "max-video-preview",
  "max-image-preview",
  "max-snippet",
];

function robotsValue(robots) {
  if (!robots) return null;
  if (typeof robots === "string") return robots;
  const values = [];
  if (robots.index) values.push("index");
  else if (typeof robots.index === "boolean") values.push("noindex");
  if (robots.follow) values.push("follow");
  else if (typeof robots.follow === "boolean") values.push("nofollow");
  for (const key of ROBOTS_KEYS) {
    const value = robots[key];
    if (value !== undefined && value !== false) values.push(typeof value === "boolean" ? key : `${key}:${value}`);
  }
  return values.join(", ") || null;
}

function imageTags(prefix, attr, images, base) {
  const out = [];
  for (const img of list(images)) {
    const url = absolute(img, base);
    if (!url) continue;
    out.push(meta(attr, prefix, url));
    if (img && typeof img === "object" && !(img instanceof URL)) {
      if (img.secureUrl) out.push(meta(attr, `${prefix}:secure_url`, absolute(img.secureUrl, base)));
      if (img.type) out.push(meta(attr, `${prefix}:type`, img.type));
      if (img.width) out.push(meta(attr, `${prefix}:width`, img.width));
      if (img.height) out.push(meta(attr, `${prefix}:height`, img.height));
      if (img.alt) out.push(meta(attr, `${prefix}:alt`, img.alt));
    }
  }
  return out;
}

function openGraphTags(og, base) {
  if (!og) return [];
  const out = [
    property("og:determiner", og.determiner),
    property("og:title", og.title),
    property("og:description", og.description),
    property("og:url", absolute(og.url, base, { page: true })),
    property("og:site_name", og.siteName),
    property("og:locale", og.locale),
    property("og:country_name", og.countryName),
    property("og:ttl", og.ttl),
    ...imageTags("og:image", "property", og.images, base),
    ...imageTags("og:video", "property", og.videos, base),
    ...imageTags("og:audio", "property", og.audio, base),
    ...list(og.emails).map((v) => property("og:email", v)),
    ...list(og.phoneNumbers).map((v) => property("og:phone_number", v)),
    ...list(og.faxNumbers).map((v) => property("og:fax_number", v)),
    ...list(og.alternateLocale).map((v) => property("og:locale:alternate", v)),
  ];
  const type = og.type;
  if (type) out.push(property("og:type", type));
  if (type === "article") {
    out.push(
      property("article:published_time", og.publishedTime),
      property("article:modified_time", og.modifiedTime),
      property("article:expiration_time", og.expirationTime),
      ...list(og.authors).map((v) => property("article:author", hrefOf(v))),
      property("article:section", og.section),
      ...list(og.tags).map((v) => property("article:tag", v)),
    );
  } else if (type === "book") {
    out.push(
      property("book:isbn", og.isbn),
      property("book:release_date", og.releaseDate),
      ...list(og.authors).map((v) => property("book:author", hrefOf(v))),
      ...list(og.tags).map((v) => property("book:tag", v)),
    );
  } else if (type === "profile") {
    out.push(
      property("profile:first_name", og.firstName),
      property("profile:last_name", og.lastName),
      property("profile:username", og.username),
      property("profile:gender", og.gender),
    );
  }
  return out;
}

function twitterTags(tw, base) {
  if (!tw) return [];
  const images = list(tw.images);
  const card = tw.card || (images.length ? "summary_large_image" : "summary");
  return [
    name("twitter:card", card),
    name("twitter:site", tw.site),
    name("twitter:site:id", tw.siteId),
    name("twitter:creator", tw.creator),
    name("twitter:creator:id", tw.creatorId),
    name("twitter:title", tw.title),
    name("twitter:description", tw.description),
    ...imageTags("twitter:image", "name", images, base),
  ];
}

function iconTags(icons, base) {
  if (!icons) return [];
  const groups =
    typeof icons === "string" || icons instanceof URL || Array.isArray(icons) ? { icon: icons } : icons;
  const out = [];
  const add = (rel, item) => {
    const href = absolute(item, base);
    if (!href) return;
    const extra = item && typeof item === "object" && !(item instanceof URL) ? item : {};
    out.push(
      link({
        rel: extra.rel || rel,
        href,
        type: extra.type,
        sizes: extra.sizes,
        media: extra.media,
        color: extra.color,
        fetchpriority: extra.fetchPriority,
      }),
    );
  };
  for (const item of list(groups.shortcut)) add("shortcut icon", item);
  for (const item of list(groups.icon)) add("icon", item);
  for (const item of list(groups.apple)) add("apple-touch-icon", item);
  for (const item of list(groups.other)) add(item?.rel || "icon", item);
  return out;
}

function alternateTags(alt, base) {
  if (!alt) return [];
  const out = [];
  if (alt.canonical) {
    const extra = typeof alt.canonical === "object" && !(alt.canonical instanceof URL) ? alt.canonical : {};
    out.push(link({ rel: "canonical", href: absolute(alt.canonical, base, { page: true }), title: extra.title }));
  }
  for (const [lang, value] of Object.entries(alt.languages || {})) {
    for (const item of list(value)) {
      out.push(link({ rel: "alternate", hreflang: lang, href: absolute(item, base, { page: true }), title: item?.title }));
    }
  }
  for (const [media, value] of Object.entries(alt.media || {})) {
    for (const item of list(value)) out.push(link({ rel: "alternate", media, href: absolute(item, base), title: item?.title }));
  }
  for (const [type, value] of Object.entries(alt.types || {})) {
    for (const item of list(value)) out.push(link({ rel: "alternate", type, href: absolute(item, base), title: item?.title }));
  }
  return out;
}

function verificationTags(v) {
  if (!v) return [];
  const names = { google: "google-site-verification", yahoo: "y_key", yandex: "yandex-verification", me: "me" };
  const out = [];
  for (const [key, metaName] of Object.entries(names)) for (const value of list(v[key])) out.push(name(metaName, value));
  for (const [key, value] of Object.entries(v.other || {})) for (const item of list(value)) out.push(name(key, item));
  return out;
}

function appleWebAppTags(app, base) {
  if (!app) return [];
  const config = app === true ? { capable: true } : app;
  const out = [];
  if (config.capable) out.push(name("mobile-web-app-capable", "yes"));
  out.push(name("apple-mobile-web-app-title", config.title));
  for (const image of list(config.startupImage)) {
    out.push(link({ rel: "apple-touch-startup-image", href: absolute(image, base), media: image?.media }));
  }
  out.push(name("apple-mobile-web-app-status-bar-style", config.statusBarStyle));
  return out;
}

function formatDetectionTag(fd) {
  if (!fd) return "";
  const parts = Object.entries(fd)
    .filter(([, v]) => v === false)
    .map(([k]) => `${k}=no`);
  return parts.length ? name("format-detection", parts.join(", ")) : "";
}

function themeColorTags(themeColor) {
  return list(themeColor).map((item) => {
    if (typeof item === "string") return name("theme-color", item);
    if (!item?.color) return "";
    return item.media
      ? `<meta name="theme-color" media="${esc(item.media)}" content="${esc(item.color)}" />`
      : name("theme-color", item.color);
  });
}

const VIEWPORT_KEYS = {
  width: "width",
  height: "height",
  initialScale: "initial-scale",
  minimumScale: "minimum-scale",
  maximumScale: "maximum-scale",
  viewportFit: "viewport-fit",
  userScalable: "user-scalable",
  interactiveWidget: "interactive-widget",
};

function viewportContent(viewport) {
  if (!viewport) return null;
  if (typeof viewport === "string") return viewport;
  const parts = [];
  for (const [key, attr] of Object.entries(VIEWPORT_KEYS)) {
    const value = viewport[key];
    if (value === undefined || value === null) continue;
    parts.push(`${attr}=${typeof value === "boolean" ? (value ? "yes" : "no") : value}`);
  }
  return parts.length ? parts.join(", ") : null;
}

/** Renders resolved metadata and viewport as head tags (no block markers). */
export function metadataTags({ metadata = {}, viewport = {} } = {}) {
  const m = metadata || {};
  const v = viewport || {};
  const base = baseOf(m.metadataBase);
  const authors = list(m.authors);
  const robots = m.robots;
  const tags = [
    // The app's viewport export; the framework adds the default otherwise.
    name("viewport", viewportContent(v) ?? viewportContent(typeof m.viewport === "object" ? m.viewport : null)),
    m.title != null ? `<title>${esc(m.title)}</title>` : "",
    name("description", m.description),
    name("application-name", m.applicationName),
    ...authors.map((a) => (a?.name ? name("author", a.name) : "")),
    ...authors.map((a) => (a?.url ? link({ rel: "author", href: absolute(a.url, base) }) : "")),
    m.manifest ? link({ rel: "manifest", href: absolute(m.manifest, base) }) : "",
    name("generator", m.generator),
    name("keywords", Array.isArray(m.keywords) ? m.keywords.join(", ") : m.keywords),
    name("referrer", m.referrer),
    ...themeColorTags(v.themeColor ?? m.themeColor),
    name("color-scheme", v.colorScheme ?? m.colorScheme),
    name("creator", m.creator),
    name("publisher", m.publisher),
    name("robots", robotsValue(robots)),
    name("googlebot", robots && typeof robots === "object" ? robotsValue(robots.googleBot) : null),
    name("category", m.category),
    name("classification", m.classification),
    ...alternateTags(m.alternates, base),
    ...verificationTags(m.verification),
    ...appleWebAppTags(m.appleWebApp, base),
    formatDetectionTag(m.formatDetection),
    ...list(m.archives).map((href) => link({ rel: "archives", href: absolute(href, base) })),
    ...list(m.assets).map((href) => link({ rel: "assets", href: absolute(href, base) })),
    ...list(m.bookmarks).map((href) => link({ rel: "bookmarks", href: absolute(href, base) })),
    ...openGraphTags(m.openGraph, base),
    ...twitterTags(m.twitter, base),
    ...iconTags(m.icons, base),
    ...Object.entries(m.other || {}).flatMap(([key, value]) => list(value).map((item) => name(key, item))),
  ];
  return tags.filter(Boolean).join("\n");
}

/** Head tags for resolved metadata, wrapped in the block markers. */
export function metadataHead(resolved) {
  const tags = metadataTags(resolved);
  return tags ? `${METADATA_START}\n${tags}\n${METADATA_END}` : "";
}

/** Removes rendered metadata blocks from a captured head. */
export function stripMetadataBlock(head) {
  return String(head || "").replace(METADATA_BLOCK, "");
}

export function hasViewportTag(html) {
  return /<meta[^>]+name=["']?viewport/i.test(String(html || ""));
}
