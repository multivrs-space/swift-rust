// Portable request-time SSR handler used by emitted Vercel functions
// (edge / node / bun). No Bun-only APIs — renders with react-dom/server.
// Mirrors the dev-server route pipeline so emitted functions behave the same.
import * as React from "react";
import {
  applyControl,
  closeDocument,
  composeTree,
  errorDigest,
  errorDocument,
  globalErrorProps,
  isControlFlowError,
  isNavigation,
  lateRedirect,
  lateReplacement,
  loadingTree,
  MAX_REWRITES,
  notFoundTree,
  pageRenderExports,
  pickVariant,
  renderErrorBoundary,
  renderPage,
  REWRITE_HEADER,
  respondWithLoading,
  rewriteTarget,
  runLoaders,
  streamDocument,
  wantsLoading,
} from "../render-core.mjs";
import { buildRouteCtx, nodeToWebRequest, sendWebResponseToNode } from "../server-core.mjs";
import { bootScriptTag, injectClientRuntime, segmentKey, serverSegment } from "./island-ssr.mjs";
import { collectRouteMetadata, hasViewportTag, metadataHead, stripMetadataBlock } from "./metadata.mjs";
import { runWithRouteContext } from "./route-context.mjs";

const { createElement } = React;

// A root layout or shell.tsx that renders <html> owns the document.
function isFullDocumentHtml(html) {
  return /^\s*(?:<!doctype html>\s*)?<html[\s>]/i.test(html);
}

const HEAD_TAG = /<(meta|link|base)\b[^>]*>|<(title|style|script|noscript)\b[\s\S]*?<\/\2>/gi;

// Adds the captured head assets to a document the app rendered, skipping tags
// it already has, then the route's metadata block, plus charset and viewport
// when nothing set them.
function intoDocument(doc, head, meta = "") {
  let out = /^\s*<!doctype/i.test(doc) ? doc : `<!DOCTYPE html>${doc}`;
  if (!out.includes("</head>")) out = out.replace(/<body([\s>])/i, "<head></head><body$1");
  const missing = (head.match(HEAD_TAG) || []).filter((tag) => !out.includes(tag)).join("");
  let defaults = "";
  if (!/<meta[^>]+charset/i.test(out) && !/<meta[^>]+charset/i.test(missing)) defaults += '<meta charset="utf-8" />';
  if (!hasViewportTag(out + missing + meta)) {
    defaults += '<meta name="viewport" content="width=device-width, initial-scale=1" />';
  }
  if (defaults) out = out.replace(/<head(\s[^>]*)?>/i, (open) => open + defaults);
  return out.replace("</head>", `${missing}${meta}</head>`);
}

function beforeBodyEnd(doc, html) {
  if (!html) return doc;
  const at = doc.lastIndexOf("</body>");
  return at === -1 ? doc + html : doc.slice(0, at) + html + doc.slice(at);
}

// Search engines get the whole page: they may not wait for the rest of a stream.
const CRAWLER = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse/i;

let edgePromise = null;
const loadEdge = () => (edgePromise ??= import("react-dom/server.edge"));

async function renderHtml(tree) {
  const { html } = await renderPage({ React, edge: await loadEdge(), tree });
  return html;
}

function isParamPlaceholder(seg, token) {
  if (!seg) return true;
  let decoded = seg;
  try {
    decoded = decodeURIComponent(seg);
  } catch {}
  return decoded === token || /^\[.+\]$/.test(decoded);
}

function matchParams(pattern, pathname, url, headers) {
  let effectivePath = pathname;
  if (effectivePath.includes("[") || /%5b/i.test(effectivePath)) {
    for (const h of ["x-matched-path", "x-forwarded-uri", "x-original-url"]) {
      const candidate = headers?.get?.(h)?.split("?")[0];
      if (candidate && !candidate.includes("[") && !/%5b/i.test(candidate)) {
        effectivePath = candidate;
        break;
      }
    }
  }
  const segs = effectivePath.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
  const routeMatches = new URLSearchParams(headers?.get?.("x-now-route-matches") || "");
  const params = {};
  let paramIdx = 0;
  for (let i = 0; i < pattern.length; i++) {
    const p = pattern[i];
    if (p.startsWith("[[...") && p.endsWith("]]")) {
      const name = p.slice(5, -2);
      const idx = paramIdx++;
      const tail = segs.slice(i);
      if (tail.length === 0 || isParamPlaceholder(tail[0], p)) {
        const fallback =
          url?.searchParams?.get(`__sr_p${idx}`) ??
          url?.searchParams?.get(name) ??
          routeMatches.get(String(idx + 1)) ??
          routeMatches.get(name);
        if (fallback != null && fallback !== "" && !isParamPlaceholder(fallback, p)) {
          params[name] = fallback
            .split("/")
            .filter(Boolean)
            .map((s) => {
              try {
                return decodeURIComponent(s);
              } catch {
                return s;
              }
            });
        } else {
          params[name] = undefined;
        }
      } else {
        params[name] = tail.map((s) => {
          try {
            return decodeURIComponent(s);
          } catch {
            return s;
          }
        });
      }
      return params;
    }
    if (p.startsWith("[...") && p.endsWith("]")) {
      const name = p.slice(4, -1);
      const idx = paramIdx++;
      const tail = segs.slice(i);
      if (tail.length === 0 || isParamPlaceholder(tail[0], p)) {
        const fallback =
          url?.searchParams?.get(`__sr_p${idx}`) ??
          url?.searchParams?.get(name) ??
          routeMatches.get(String(idx + 1)) ??
          routeMatches.get(name);
        if (fallback != null && !isParamPlaceholder(fallback, p)) {
          params[name] = fallback
            .split("/")
            .filter(Boolean)
            .map((s) => {
              try {
                return decodeURIComponent(s);
              } catch {
                return s;
              }
            });
        } else {
          params[name] = [];
        }
      } else {
        params[name] = tail.map((s) => {
          try {
            return decodeURIComponent(s);
          } catch {
            return s;
          }
        });
      }
      return params;
    }
    if (p.startsWith("[") && p.endsWith("]")) {
      const name = p.slice(1, -1);
      const idx = paramIdx++;
      const rawSeg = segs[i];
      if (!isParamPlaceholder(rawSeg, p)) {
        try {
          params[name] = decodeURIComponent(rawSeg);
        } catch {
          params[name] = rawSeg;
        }
      } else {
        const fallback =
          url?.searchParams?.get(`__sr_p${idx}`) ??
          url?.searchParams?.get(name) ??
          routeMatches.get(String(idx + 1)) ??
          routeMatches.get(name);
        if (fallback != null && !isParamPlaceholder(fallback, p)) {
          params[name] = fallback;
        }
      }
    }
  }
  return params;
}

const pick = (mod, ...keys) => {
  for (const k of keys) if (mod && mod[k] != null) return mod[k];
  return undefined;
};
const matchesMatcher = (pathname, matcher) => {
  const list = Array.isArray(matcher) ? matcher : [matcher];
  return list.some((m) => {
    if (typeof m !== "string") return false;
    const glob = m.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "::").replace(/\*/g, "[^/]*").replace(/::/g, ".*");
    return new RegExp(`^${glob}$`).test(pathname);
  });
};
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// ── seo.ts (per-request) ────────────────────────────────────────────────────
function buildSeoHead(r) {
  if (!r || typeof r !== "object") return "";
  const out = [];
  if (r.title) out.push(`<title>${esc(r.title)}</title>`);
  if (r.description) out.push(`<meta name="description" content="${esc(r.description)}" />`);
  if (r.canonical) out.push(`<link rel="canonical" href="${esc(r.canonical)}" />`);
  if (r.robots) out.push(`<meta name="robots" content="${esc(r.robots)}" />`);
  for (const [k, v] of Object.entries(r.openGraph || {})) out.push(`<meta property="og:${esc(k)}" content="${esc(v)}" />`);
  for (const a of r.alternates || []) out.push(`<link rel="alternate" hreflang="${esc(a.hreflang)}" href="${esc(a.href)}" />`);
  const jsonLd = r.jsonLd ? (Array.isArray(r.jsonLd) ? r.jsonLd : [r.jsonLd]) : [];
  for (const ld of jsonLd) out.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
  return out.join("\n");
}
// Drop captured metadata tags so per-request metadata/seo can replace them.
function stripMeta(head) {
  return stripMetadataBlock(head)
    .replace(/<title>[\s\S]*?<\/title>/gi, "")
    .replace(/<meta\s+name="description"[^>]*>/gi, "")
    .replace(/<meta\s+name="keywords"[^>]*>/gi, "")
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, "")
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, "");
}

function cacheControl(plan) {
  if (!plan) return null;
  if (plan.ttl === 0 || plan.noStore) return "no-store";
  const parts = [];
  if (typeof plan.ttl === "number") parts.push(`s-maxage=${plan.ttl}`, "stale-while-revalidate");
  return parts.length ? `public, ${parts.join(", ")}` : null;
}

// The server swaps a response carrying this header for the app's 404 page.
export const NOT_FOUND_HEADER = "x-swift-rust-not-found";
function notFoundResponse() {
  return new Response("Not Found", { status: 404, headers: { [NOT_FOUND_HEADER]: "1" } });
}

const REDIRECT_DIGEST = /^REDIRECT;(\d*);([\s\S]*)$/;

function controlResponse(err, url) {
  if (err?.__response instanceof Response) return new Response(err.__response.body, err.__response);
  const digest = String(err?.digest || "");
  const redirect = digest.match(REDIRECT_DIGEST);
  if (redirect) {
    return new Response(null, { status: Number(redirect[1]) || 307, headers: { Location: new URL(redirect[2], url).toString() } });
  }
  if (digest === "FORBIDDEN" || err?.name === "ForbiddenError") return new Response("Forbidden", { status: 403 });
  if (digest === "UNAUTHORIZED" || err?.name === "UnauthorizedError") return new Response("Unauthorized", { status: 401 });
  return null;
}

const NOINDEX = '<meta name="robots" content="noindex" />';
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };

// Rewrites between functions travel in a header. It names proxies that have
// already run, so it only counts when it carries this build's secret.
const toBase64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const fromBase64 = (text) => new TextDecoder().decode(Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0)));

function readForwarded(request, secret) {
  const header = request.headers.get(REWRITE_HEADER);
  if (!secret || !header?.startsWith(`${secret}.`)) return null;
  const { ran, count, locals } = JSON.parse(fromBase64(header.slice(secret.length + 1)));
  const map = new Map(Object.entries(locals));
  return { ran: new Set(ran), count, locals: { get: (k) => map.get(k), set: (k, v) => map.set(k, v), entries: () => map.entries() } };
}

async function forwardRewrite({ target, state }, request, secret) {
  const headers = new Headers(request.headers);
  const passed = { ran: [...state.ran], count: state.count, locals: Object.fromEntries(state.locals?.entries?.() ?? []) };
  headers.set(REWRITE_HEADER, `${secret}.${toBase64(JSON.stringify(passed))}`);
  headers.delete("host");
  headers.delete("content-length");
  const hasBody = request.method !== "GET" && request.method !== "HEAD" && !request.bodyUsed;
  const response = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  });
  const out = new Response(response.body, response);
  out.headers.delete("content-encoding");
  out.headers.delete("content-length");
  for (const c of state.setCookies || []) out.headers.append("set-cookie", c);
  return out;
}

const component = (mod, ...names) => {
  const found = pick(mod, "default", ...names);
  return typeof found === "function" || (found && typeof found === "object" && found.$$typeof) ? found : null;
};

/**
 * Makes the request handler of one page. `handler(request, state)` resolves to
 * a Response; when the route calls rewrite(), the response carries `rewrite`
 * (`{ target, state }`) for the server to answer with another route. On hosts
 * where every page is a function of its own, the handler does that itself.
 */
export function makeRouteHandler(opts) {
  const segmentsOf = opts.segments || [];
  const hasLoading = segmentsOf.some((s) => component(s.loading, "Loading"));
  const config = {};
  for (const mod of opts.configs || []) {
    const c = pick(mod, "config", "default");
    if (c && typeof c === "object") Object.assign(config, c, { headers: { ...config.headers, ...c.headers } });
  }
  const configHeaders = Object.entries(config.headers || {});

  async function webFetch(request, state) {
    if (!wantsLoading(request) || !hasLoading) return runWithRouteContext(() => handleRequest(request, state));
    // A navigation: say what to show while the page is being made.
    let started;
    const ready = new Promise((resolve) => (started = resolve));
    const page = runWithRouteContext(() => handleRequest(request, state, started));
    return respondWithLoading({
      page,
      loadingDocument: () =>
        runWithRouteContext(async () => {
          const route = await Promise.race([ready, page.then(() => null)]);
          return route && route.loading();
        }),
      headers: () => ({ ...HTML_HEADERS, "cache-control": "no-store" }),
    });
  }

  function resolvePath(url, params) {
    for (const k of [...url.searchParams.keys()]) {
      if (k.startsWith("__sr_p")) url.searchParams.delete(k);
    }
    if (!url.pathname.includes("[") && !/%5b/i.test(url.pathname)) return;
    const resolved = [];
    for (const seg of opts.pattern || []) {
      const name = seg.match(/^\[\[?(?:\.\.\.)?([^[\]]+)\]\]?$/)?.[1];
      if (!name) resolved.push(seg);
      else for (const v of [params[name]].flat()) if (v != null) resolved.push(encodeURIComponent(String(v)));
    }
    if (resolved.length) url.pathname = `/${resolved.join("/")}`;
  }

  function buildSegments(ctx, url) {
    const { params } = ctx;
    return segmentsOf.map((s) => {
      const out = { dir: s.dir, params, errorIsland: s.errorIsland || null };
      const Layout = component(s.layout, "Layout", "layout");
      if (Layout) {
        const slots = {};
        for (const slot of s.slots || []) {
          const Slot = component(slot.mod, "Page", "Fragment", "page", "fragment");
          if (!Slot) continue;
          const Fallback = component(slot.fallback, "Fallback");
          const element = createElement(Slot, { params });
          slots[slot.name] = Fallback ? createElement(React.Suspense, { fallback: createElement(Fallback) }, element) : element;
        }
        out.layout = (child) => serverSegment(React, segmentKey(s.dir, params), createElement(Layout, slots, child));
      }
      const Template = component(s.template, "Template", "template");
      if (Template) {
        out.template = (child) =>
          serverSegment(React, segmentKey(s.dir, params, `template:${url.pathname}`), createElement(Template, null, child));
      }
      const Loading = component(s.loading, "Loading");
      if (Loading) out.loading = () => createElement(Loading);
      const ErrorPage = component(s.error, "ErrorBoundary", "error");
      if (ErrorPage) out.error = ({ error, reset }) => createElement(ErrorPage, { error, reset });
      const Recovery = component(s.recovery, "ErrorRecovery");
      if (Recovery) out.recovery = (props) => createElement(Recovery, props);
      const NotFound = component(s.notFound, "NotFound", "notFound");
      if (NotFound) out.notFound = () => createElement(NotFound);
      return out;
    });
  }

  const Shell = component(opts.shell, "Shell", "shell");
  const inShell = (tree) => (Shell ? createElement(Shell, null, tree) : tree);

  function routeDocument(ctx, body, { head, meta, extra = "" }) {
    let html = isFullDocumentHtml(body)
      ? intoDocument(closeDocument(body), head, meta)
      : `<!DOCTYPE html><html lang="${esc(ctx.__locale || "en")}"><head>${head}${meta}</head><body>${body}</body></html>`;
    // The runtime marker closes server-rendered content; scripts follow it.
    if (opts.buildId) html = injectClientRuntime(html, { build: opts.buildId, params: ctx.params });
    return beforeBodyEnd(html, `${opts.bodyScripts || ""}${extra}`);
  }

  async function layoutMetadata(ctx, robots) {
    try {
      const resolved = await collectRouteMetadata(
        segmentsOf.map((s) => s.layout).filter(Boolean),
        { params: ctx.params, searchParams: ctx.searchParams },
      );
      if (robots) resolved.metadata = { ...resolved.metadata, robots };
      return metadataHead(resolved);
    } catch {
      return "";
    }
  }

  async function handleRequest(request, inherited = null, started = null) {
    const url = new URL(request.url);
    const params = matchParams(opts.pattern || [], url.pathname, url, request.headers);
    resolvePath(url, params);
    const ctx = buildRouteCtx(request, url, params, Object.fromEntries(url.searchParams.entries()));
    ctx.runtime = opts.runtime;
    const state = inherited ?? readForwarded(request, opts.rewriteSecret) ?? { ran: new Set(), count: 0 };
    if (state.locals) ctx.locals = state.locals;
    if (state.cookies) {
      ctx.cookies = state.cookies;
      ctx.__setCookies = state.setCookies;
    }
    const setCookies = ctx.__setCookies;
    const withCookies = (response) => {
      for (const c of setCookies) response.headers.append("set-cookie", c);
      return response;
    };
    const segments = buildSegments(ctx, url);
    let headAssets = stripMeta(opts.head || "");

    const notFoundPage = async () => {
      const found = notFoundTree(React, segments);
      if (!found) return null;
      return routeDocument(ctx, await renderHtml(inShell(found.tree)), {
        head: headAssets,
        meta: await layoutMetadata(ctx, "noindex"),
      });
    };

    // Logs a failure and renders error.tsx, or whatever stands in for it.
    const errorPage = async (err) => {
      const digest = errorDigest(err);
      console.error(`[swift-rust] ${request.method} ${url.pathname} failed (error ${digest}):`, err?.stack ?? err);
      if (typeof opts.onRequestError === "function") {
        try {
          await opts.onRequestError(err, request, { routerKind: "App Router", routePath: url.pathname });
        } catch {}
      }
      const rendered = await renderErrorBoundary(React, segments, err, { expose: false, render: (tree) => renderHtml(inShell(tree)) });
      if (rendered) return routeDocument(ctx, rendered.html, { head: headAssets, meta: await layoutMetadata(ctx, "noindex") });
      const GlobalError = component(opts.globalError, "GlobalError");
      if (GlobalError) {
        try {
          return routeDocument(ctx, await renderHtml(createElement(GlobalError, globalErrorProps(err, false))), { head: headAssets, meta: "" });
        } catch {}
      }
      return errorDocument(digest);
    };

    try {
      for (const [i, mod] of (opts.proxies || []).entries()) {
        const fn = pick(mod, "default", "proxy");
        const id = opts.proxyIds?.[i] ?? mod;
        if (typeof fn !== "function" || state.ran.has(id)) continue;
        if (mod.matcher && !matchesMatcher(url.pathname, mod.matcher)) continue;
        state.ran.add(id);
        applyControl(await fn(ctx));
      }

      // i18n — resolve locale into locals
      const i18nCfg = pick(opts.i18n || {}, "i18n", "default");
      if (i18nCfg && Array.isArray(i18nCfg.locales)) {
        let locale = i18nCfg.defaultLocale ?? i18nCfg.locales[0];
        if (typeof i18nCfg.resolve === "function") locale = (await i18nCfg.resolve(ctx)) || locale;
        else if (i18nCfg.strategy === "cookie") locale = ctx.cookies.get("locale") || locale;
        else if (i18nCfg.strategy === "header") {
          const al = request.headers.get("accept-language")?.split(",")[0]?.split("-")[0];
          if (al && i18nCfg.locales.includes(al)) locale = al;
        }
        ctx.locals.set("locale", locale);
        ctx.__locale = locale;
      }

      // schema / query
      const querySpec = pick(opts.query || {}, "query");
      for (const mod of opts.schemas || []) {
        if (mod.params?.safeParse) {
          const r = mod.params.safeParse(ctx.params);
          if (!r.success) {
            return withCookies(Response.json({ error: "Invalid params", issues: r.error?.issues ?? r.error }, { status: 400 }));
          }
          Object.assign(ctx.params, r.data);
        }
        const searchSchema = querySpec?.parse ?? mod.searchParams;
        if (searchSchema?.safeParse) {
          const r = searchSchema.safeParse(ctx.searchParams);
          if (r.success) Object.assign(ctx.searchParams, r.data);
        }
      }

      // guard (opt-in)
      if (opts.guardEnabled || config.guard === true) {
        for (const mod of opts.guards || []) {
          const fn = pick(mod, "default", "guard");
          if (typeof fn === "function") applyControl(await fn(ctx));
        }
      }
      started?.({
        loading: async () => {
          const tree = loadingTree(React, segments);
          return routeDocument(ctx, await renderHtml(inShell(tree)), { head: headAssets, meta: await layoutMetadata(ctx) });
        },
      });

      // action (mutations)
      let actionData;
      if (ctx.method !== "GET" && ctx.method !== "HEAD" && opts.action) {
        const fn = pick(opts.action, "default", "action");
        if (typeof fn === "function") {
          actionData = await fn(Object.assign({}, ctx, { formData: () => request.formData(), json: () => request.json() }));
          applyControl(actionData);
        }
      }

      // loaders, side by side
      const loaded = await runLoaders(
        (opts.loaders || []).map((mod) => {
          const fn = pick(mod, "default", "loader");
          return (loaderCtx) => (typeof fn === "function" ? fn(loaderCtx) : undefined);
        }),
        ctx,
      );
      const loaderData = loaded.length ? loaded[loaded.length - 1] : undefined;
      const loaders = Object.fromEntries(loaded.map((data, i) => [opts.loaderDirs?.[i] ?? String(i), data]));

      // state
      let serverState;
      const stateFn = pick(opts.state || {}, "default", "state");
      if (typeof stateFn === "function") serverState = await stateFn(ctx);

      // seo
      let seoHead = "";
      const seoFn = pick(opts.seo || {}, "default", "seo");
      if (typeof seoFn === "function") seoHead = buildSeoHead(await seoFn(Object.assign({}, ctx, { data: loaderData })));

      // per-request metadata and viewport (layouts, then the page)
      let metaHead = metadataHead(
        await collectRouteMetadata([...segmentsOf.map((s) => s.layout), opts.page], {
          params: ctx.params,
          searchParams: ctx.searchParams,
        }),
      );
      if (/<title/i.test(seoHead)) metaHead = metaHead.replace(/<title>[\s\S]*?<\/title>/i, "");
      headAssets += seoHead;

      // Expose loader/action data to useLoaderData()/useActionData() via the
      // router's globalThis context box (same channel the dev server uses).
      const g = globalThis;
      g.__SR_ROUTE_CTX__ = g.__SR_ROUTE_CTX__ || { current: null };
      g.__SR_ROUTE_CTX__.current = { request: ctx, loaderData, actionData, loaders };

      // revalidate → Cache-Control + tags
      const pageExports = pageRenderExports(opts.page);
      const ttl = config.revalidate ?? pageExports.revalidate;
      let plan = ttl != null ? { ttl } : undefined;
      const revFn = pick(opts.revalidate || {}, "default", "revalidate");
      if (typeof revFn === "function") {
        const p = await revFn(Object.assign({}, ctx, { data: loaderData, afterAction: ctx.method !== "GET" }));
        if (p && typeof p === "object") plan = { ...plan, ...p };
      }
      const cc = cacheControl(plan);

      // render: page → layouts. "use client" route files arrive as island
      // wrappers (see the build's island plugin); segment markers let the
      // browser keep layouts mounted across navigation.
      const Page = (await pickVariant(opts.variant, ctx)) ?? component(opts.page, "Page", "page");
      const page = serverSegment(
        React,
        segmentKey(opts.pageDir ?? "", ctx.params, "page"),
        createElement(Page, { params: ctx.params, searchParams: ctx.searchParams, loaderData }),
      );
      const stateScript =
        serverState !== undefined ? `<script>window.__SR_STATE__=${JSON.stringify(serverState).replace(/</g, "\\u003c")}</script>` : "";
      // A page a cache may keep is sent whole, so a late failure is never kept.
      const streaming =
        ctx.method === "GET" &&
        !isNavigation(request) &&
        (!cc || cc === "no-store") &&
        !CRAWLER.test(request.headers.get("user-agent") || "");
      const { html: body, rest } = await renderPage({
        React,
        edge: await loadEdge(),
        tree: inShell(composeTree(React, segments, page)),
        streaming,
        onLate: async (err) => {
          const target = String(err?.digest || "").match(REDIRECT_DIGEST);
          if (target) return lateRedirect(new URL(target[2], url).toString());
          if (err?.digest === "NOT_FOUND" || err?.name === "NotFoundError") {
            const page = await notFoundPage();
            return lateReplacement(page ?? "<h1>404</h1><p>This page could not be found.</p>", NOINDEX);
          }
          return lateReplacement(await errorPage(isControlFlowError(err) ? new Error(`${err.message} was called after the page started`) : err), NOINDEX);
        },
      });
      const html = routeDocument(ctx, body, { head: headAssets, meta: metaHead, extra: stateScript });
      if (!rest) g.__SR_ROUTE_CTX__.current = null;

      const isPpr = Boolean(opts.page?.experimental_ppr || opts.page?.config?.ppr || config.ppr || config.experimental_ppr);
      const headers = new Headers({ ...HTML_HEADERS, "x-swift-rust-runtime": opts.runtime || "bun" });
      if (isPpr) {
        headers.set("x-swift-rust-render", "ppr");
        headers.set("x-swift-rust-ppr", "1");
      }
      for (const [k, v] of configHeaders) headers.set(k, String(v));
      if (cc) headers.set("cache-control", cc);
      const tags = plan?.tags || plan?.invalidate;
      if (Array.isArray(tags) && tags.length) headers.set("x-vercel-cache-tags", tags.join(","));
      const content = rest ? streamDocument({ doc: html, rest, bootTag: opts.buildId ? bootScriptTag(opts.buildId) : "" }) : html;
      return withCookies(new Response(content, { headers }));
    } catch (thrown) {
      let err = thrown;
      try {
        const digest = String(err?.digest || "");
        if (digest.startsWith("REWRITE;")) {
          const to = digest.slice("REWRITE;".length);
          if (state.count >= MAX_REWRITES) throw new Error(`rewrite("${to}") was called ${MAX_REWRITES} times for one request`);
          const target = rewriteTarget(to, url);
          const next = { ran: state.ran, count: state.count + 1, locals: ctx.locals, cookies: ctx.cookies, setCookies };
          return Object.assign(new Response(null, { status: 500 }), { rewrite: { target, state: next } });
        }
        const response = controlResponse(err, url);
        if (response) return withCookies(response);
        if (digest === "NOT_FOUND" || err?.name === "NotFoundError") {
          const page = await notFoundPage();
          return withCookies(page ? new Response(page, { status: 404, headers: HTML_HEADERS }) : notFoundResponse());
        }
      } catch (failure) {
        err = failure;
      }
      return withCookies(new Response(await errorPage(err), { status: 500, headers: { ...HTML_HEADERS, "cache-control": "no-store" } }));
    }
  }

  async function answer(request) {
    const response = await webFetch(request);
    if (!response.rewrite) return response;
    if (!opts.rewriteSecret) return new Response("Internal Server Error", { status: 500 });
    return forwardRewrite(response.rewrite, request, opts.rewriteSecret);
  }

  async function universalHandler(req, res) {
    if (res && typeof res.end === "function") {
      const webReq = await nodeToWebRequest(req);
      const webRes = await answer(webReq);
      await sendWebResponseToNode(webRes, res);
      return;
    }
    return answer(req);
  }
  universalHandler.fetch = universalHandler;
  /** For a server that holds every route: returns rewrites instead of following them. */
  universalHandler.handle = webFetch;
  return universalHandler;
}
