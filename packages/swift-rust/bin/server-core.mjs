import { errorDigest, errorDocument } from "./render-core.mjs";

const OPT_CATCH_PARAM = /^\[\[\.{3}([^\]]+)\]\]$/;
const CATCH_PARAM = /^\[\.{3}([^\]]+)\]$/;
const NAMED_PARAM = /^\[([^\]]+)\]$/;
const ACTION_PATH = "/_swift-rust/action";
const REWRITE_PARAM = "__sr_path";

export function routeSegments(pathname) {
  const clean = pathname.split("?")[0].split("#")[0];
  if (clean === "/" || clean === "") return [];
  return clean.replace(/^\//, "").split("/").filter(Boolean);
}

const json = (obj, status = 200, headers = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...headers } });

const childDirs = (node) => node?.children || [];
const childNamed = (node, name) => childDirs(node).find((c) => c.name === name)?.node || null;
// (group) folders add no URL segment; (.), (..), (...) intercept instead.
const isRouteGroup = (name) => /^\([^.)][^)]*\)$/.test(name);
const groupChildren = (node) => childDirs(node).filter((c) => isRouteGroup(c.name));

function directChild(node, seg) {
  if (isRouteGroup(seg)) return null;
  if (seg.startsWith("_")) return childNamed(node, `%5F${seg.slice(1)}`) || childNamed(node, `%5f${seg.slice(1)}`);
  return childNamed(node, seg);
}

function walkApi(node, segs, idx, params) {
  if (idx === segs.length) {
    if (node.route) return { route: node.route, params };
    for (const g of groupChildren(node)) {
      const r = walkApi(g.node, segs, idx, params);
      if (r) return r;
    }
    for (const c of childDirs(node)) {
      const m = c.name.match(OPT_CATCH_PARAM);
      if (m && c.node.route) return { route: c.node.route, params: { ...params, [m[1]]: undefined } };
    }
    return null;
  }
  const seg = segs[idx];
  const direct = directChild(node, seg);
  if (direct) {
    const r = walkApi(direct, segs, idx + 1, params);
    if (r) return r;
  }
  for (const g of groupChildren(node)) {
    const r = walkApi(g.node, segs, idx, params);
    if (r) return r;
  }
  for (const c of childDirs(node)) {
    const named = c.name.match(NAMED_PARAM);
    if (named && !named[1].startsWith("...") && !named[1].startsWith("[")) {
      const r = walkApi(c.node, segs, idx + 1, { ...params, [named[1]]: seg });
      if (r) return r;
    }
  }
  for (const c of childDirs(node)) {
    const m = c.name.match(CATCH_PARAM);
    if (m && c.node.route) return { route: c.node.route, params: { ...params, [m[1]]: segs.slice(idx) } };
  }
  for (const c of childDirs(node)) {
    const m = c.name.match(OPT_CATCH_PARAM);
    if (m && c.node.route) return { route: c.node.route, params: { ...params, [m[1]]: segs.slice(idx) } };
  }
  return null;
}

/**
 * Resolves URL segments against the app directory's route.ts tree
 * (`{ route?, children: [{ name, node }] }`), with the dev server's precedence:
 * literal folder, then (group) folders, then `[param]`, then `[...catchAll]`,
 * then `[[...optional]]`.
 */
export function resolveApiTree(apiTree, segments) {
  if (!apiTree) return null;
  return walkApi(apiTree, segments, 0, {});
}

function walkLeaf(node, segs, idx, params) {
  if (idx === segs.length) return { node, params };
  const seg = segs[idx];
  const direct = directChild(node, seg);
  if (direct) {
    const r = walkLeaf(direct, segs, idx + 1, params);
    if (r) return r;
  }
  for (const g of groupChildren(node)) {
    const r = walkLeaf(g.node, segs, idx, params);
    if (r && (r.node.rpc || r.node.stream)) return r;
  }
  for (const c of childDirs(node)) {
    const named = c.name.match(NAMED_PARAM);
    if (named && !named[1].startsWith("...") && !named[1].startsWith("[")) {
      const r = walkLeaf(c.node, segs, idx + 1, { ...params, [named[1]]: seg });
      if (r) return r;
    }
  }
  for (const c of childDirs(node)) {
    const m = c.name.match(CATCH_PARAM);
    if (m) return { node: c.node, params: { ...params, [m[1]]: segs.slice(idx) } };
  }
  for (const c of childDirs(node)) {
    const m = c.name.match(OPT_CATCH_PARAM);
    if (m) return { node: c.node, params: { ...params, [m[1]]: segs.slice(idx) } };
  }
  return null;
}

/** Resolves a pathname to its app-dir leaf folder, as the dev server does for rpc.ts / stream.ts. */
export function resolveLeafTree(appTree, segments) {
  return appTree ? walkLeaf(appTree, segments, 0, {}) : null;
}

const decodeBody = (bytes) => new TextDecoder().decode(bytes);

/**
 * Reads the body for the handler's `body` argument and returns a request that
 * can still be read. Uploads (multipart and other binary types) are left alone:
 * their handler reads the request itself, and `body` is null.
 */
async function readBody(request) {
  if (request.method === "GET" || request.method === "HEAD" || !request.body) return { request, body: null };
  const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const isText = !type || type.startsWith("text/") || type === "application/x-www-form-urlencoded" || /[/+](?:json|xml|javascript)$/.test(type);
  if (!isText) return { request, body: null };
  const bytes = await request.arrayBuffer();
  const text = decodeBody(bytes);
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  const copy = new Request(request.url, { method: request.method, headers: request.headers, body: bytes, signal: request.signal });
  return { request: copy, body };
}

// redirect(), notFound(), forbidden() and unauthorized() thrown in a route.ts.
function apiControlResponse(err, url) {
  if (err?.__response instanceof Response) return err.__response;
  const digest = String(err?.digest || "");
  if (digest.startsWith("REDIRECT;")) {
    const [, status, ...to] = digest.split(";");
    return new Response(null, { status: Number(status) || 307, headers: { Location: new URL(to.join(";"), url).toString() } });
  }
  if (digest === "NOT_FOUND") return json({ error: "Not found" }, 404);
  if (digest === "FORBIDDEN") return json({ error: "Forbidden" }, 403);
  if (digest === "UNAUTHORIZED") return json({ error: "Unauthorized" }, 401);
  return null;
}

/**
 * Calls an `app/api/**\/route.ts` module the way the dev server does: the
 * handler gets `{ request, params, query, body, searchParams }`, a returned
 * `Response` passes through, plain objects become JSON, anything else text.
 */
export async function invokeApiRoute(mod, request, params) {
  const method = request.method;
  const handler = mod[method.toUpperCase()] || mod[method.toLowerCase()];
  if (typeof handler !== "function") {
    return json({ error: `Method ${method} not allowed` }, 405, {
      Allow: Object.keys(mod)
        .filter((k) => typeof mod[k] === "function" && k === k.toUpperCase())
        .join(", "),
    });
  }
  const url = new URL(request.url);
  const { request: passed, body } = await readBody(request);
  let result;
  try {
    result = await handler({
      request: passed,
      params,
      query: Object.fromEntries(url.searchParams),
      body,
      searchParams: Object.fromEntries(url.searchParams),
    });
  } catch (err) {
    const response = apiControlResponse(err, url);
    if (response) return response;
    throw err;
  }
  if (result instanceof Response) return result;
  if (result && typeof result === "object") {
    return json(result, result.status || 200, result.headers || {});
  }
  return new Response(String(result ?? ""), { status: 200, headers: { "Content-Type": "text/plain" } });
}

export const isActionRequest = (request, pathname) =>
  pathname === ACTION_PATH ||
  (request.method === "POST" && Boolean(request.headers.get("x-action-id") || request.headers.get("next-action")));

/** Parses a server-action request into `{ actionId, args, formData, isJson }` or an error Response. */
export async function parseActionRequest(request) {
  let actionId = request.headers.get("x-action-id") || request.headers.get("next-action");
  const ctype = request.headers.get("content-type") || "";
  const isForm = ctype.includes("multipart/form-data") || ctype.includes("application/x-www-form-urlencoded");
  const isJson = ctype.includes("application/json");
  let args = [];
  let formData = null;
  if (isForm) {
    try {
      formData = await request.formData();
      if (!actionId && formData.has("__sr_action_id")) actionId = String(formData.get("__sr_action_id"));
      // Arguments given with action.bind(null, …) or by useActionState.
      const bound = formData.get("__sr_action_args");
      if (typeof bound === "string") args = JSON.parse(bound);
      if (!Array.isArray(args)) throw new Error("Invalid action arguments");
      formData.delete("__sr_action_id");
      formData.delete("__sr_action_args");
    } catch {
      return { error: Response.json({ ok: false, error: "Failed to parse form data" }, { status: 400 }) };
    }
  } else if (isJson) {
    try {
      const body = await request.json();
      if (Array.isArray(body)) args = body;
      else if (body && typeof body === "object") {
        if (!actionId && body.actionId) actionId = String(body.actionId);
        if (Array.isArray(body.args)) args = body.args;
        else if (body.data !== undefined) args = [body.data];
        else args = [body];
      }
    } catch {
      return { error: Response.json({ ok: false, error: "Failed to parse JSON body" }, { status: 400 }) };
    }
  } else {
    const text = await request.text().catch(() => "");
    if (text) {
      try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) args = parsed;
        else if (parsed?.actionId) {
          if (!actionId) actionId = String(parsed.actionId);
          args = Array.isArray(parsed.args) ? parsed.args : [parsed];
        } else args = [parsed];
      } catch {
        args = [text];
      }
    }
  }
  if (!actionId) return { error: Response.json({ ok: false, error: "Missing action identifier" }, { status: 400 }) };
  let filePart = "";
  let exportName = "default";
  if (actionId.includes("#")) [filePart, exportName] = actionId.split("#");
  else if (actionId.includes(":")) [filePart, exportName] = actionId.split(":");
  else exportName = actionId;
  return { actionId, filePart, exportName, args, formData, isJson };
}

export const actionExport = (mod, exportName) =>
  mod[exportName] || (exportName === "default" ? (mod.default ?? mod.action) : null);

/** Runs a resolved server action and shapes its response like the dev server. */
export async function runServerAction(fn, parsed, request, { exposeErrors = true } = {}) {
  const fromPlainForm = !parsed.isJson && (request.headers.get("accept") || "").includes("text/html");
  try {
    const result = parsed.formData ? await fn(...parsed.args, parsed.formData) : await fn(...parsed.args);
    if (result instanceof Response) return result;
    if (fromPlainForm) {
      return new Response(null, { status: 303, headers: { Location: request.headers.get("referer") || "/" } });
    }
    return Response.json({ ok: true, data: result });
  } catch (err) {
    if (err?.digest && String(err.digest).startsWith("REDIRECT;")) {
      const [, statusStr, ...rest] = String(err.digest).split(";");
      const loc = rest.join(";");
      if (!fromPlainForm) return Response.json({ ok: true, redirect: loc });
      // A 307 or 308 would make the browser send the form to the new address.
      const status = Number.parseInt(statusStr, 10) || 303;
      return new Response(null, { status: status === 307 || status === 308 ? 303 : status, headers: { Location: loc } });
    }
    if (!exposeErrors) {
      console.error(`[swift-rust] server action ${parsed.actionId} failed:`, err?.stack ?? err);
      if (fromPlainForm) {
        return new Response(errorDocument(errorDigest(err)), { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
      return Response.json({ ok: false, error: "Server action failed" }, { status: 500 });
    }
    return Response.json({ ok: false, error: err?.message || String(err) }, { status: 500 });
  }
}

function parseCookieHeader(header) {
  const map = new Map();
  for (const part of (header || "").split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k) continue;
    const raw = part.slice(i + 1).trim();
    try {
      map.set(k, decodeURIComponent(raw));
    } catch {
      map.set(k, raw);
    }
  }
  return map;
}

function serializeCookie(name, value, opts = {}) {
  let s = `${name}=${encodeURIComponent(value)}`;
  if (opts.maxAge != null) s += `; Max-Age=${opts.maxAge}`;
  if (opts.expires) s += `; Expires=${new Date(opts.expires).toUTCString()}`;
  s += `; Path=${opts.path || "/"}`;
  if (opts.domain) s += `; Domain=${opts.domain}`;
  if (opts.httpOnly) s += "; HttpOnly";
  if (opts.secure) s += "; Secure";
  if (opts.sameSite) s += `; SameSite=${opts.sameSite[0].toUpperCase()}${opts.sameSite.slice(1)}`;
  return s;
}

/** The request context passed to pages' route files and to rpc.ts / stream.ts handlers. */
export function buildRouteCtx(request, url, params, searchParams) {
  const cookieMap = parseCookieHeader(request?.headers?.get?.("cookie") || "");
  const setCookies = [];
  const cookies = {
    get: (n) => cookieMap.get(n),
    set: (n, v, o) => {
      cookieMap.set(n, v);
      setCookies.push(serializeCookie(n, v, o));
    },
    delete: (n, o) => {
      cookieMap.delete(n);
      setCookies.push(serializeCookie(n, "", { ...o, maxAge: 0 }));
    },
    all: () => cookieMap,
  };
  const localsMap = new Map();
  return {
    url,
    method: request?.method || "GET",
    headers: request?.headers || new Headers(),
    cookies,
    params,
    searchParams,
    runtime: "bun",
    locals: { get: (k) => localsMap.get(k), set: (k, v) => localsMap.set(k, v), entries: () => localsMap.entries() },
    request,
    __setCookies: setCookies,
  };
}

/** rpc.ts: POST `{ procedure, input }` runs a procedure; GET lists them. Returns null when not handled. */
export async function invokeRpc(mod, request, ctx) {
  const procs = mod.procedures ?? mod.default;
  if (!procs || typeof procs !== "object") return null;
  if (request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const proc = procs[body.procedure];
    if (!proc) return json({ error: `Unknown procedure: ${body.procedure}` }, 404);
    let input = body.input;
    if (proc.input?.safeParse) {
      const r = proc.input.safeParse(input);
      if (!r.success) return json({ error: "Invalid input", issues: r.error?.issues ?? r.error }, 400);
      input = r.data;
    }
    return json({ data: await proc.handler(input, ctx) });
  }
  if (request.method === "GET") return json({ procedures: Object.keys(procs) });
  return null;
}

/** stream.ts: default export returns a Response or a body streamed as text/event-stream. Returns null when not handled. */
export async function invokeStream(mod, ctx) {
  const fn = mod.default ?? mod.stream;
  if (typeof fn !== "function") return null;
  const result = await fn(ctx);
  if (result instanceof Response) return result;
  return new Response(result, {
    headers: { "Content-Type": mod.contentType || "text/event-stream", "Cache-Control": "no-cache" },
  });
}

function stripExtension(p) {
  return p.replace(/\.(ts|tsx|js|jsx|mjs)$/, "");
}

/**
 * Production lookup for server actions. Only modules registered at build time
 * (`"use server"` files and actions.ts / action.ts) can be called; ids are
 * `path#export` with the path relative to the project root, `src/`, or the app dir.
 */
export function createActionRegistry(entries, defaultKeys = []) {
  const byKey = new Map();
  for (const { keys, mod } of entries) for (const k of keys) if (!byKey.has(k)) byKey.set(k, mod);
  return (filePart, exportName) => {
    let mod = null;
    if (filePart) {
      const clean = filePart.replace(/\\/g, "/").replace(/^\.?\//, "");
      mod = byKey.get(clean) || byKey.get(stripExtension(clean)) || null;
    } else {
      for (const k of defaultKeys) {
        if (byKey.has(k)) {
          mod = byKey.get(k);
          break;
        }
      }
    }
    if (!mod) return null;
    const fn = actionExport(mod, exportName);
    return typeof fn === "function" ? fn : null;
  };
}

/**
 * Handles the request-time endpoints that are not pages: server actions,
 * app/api route handlers, and rpc.ts / stream.ts leaves. Resolves to null when
 * the request is for something else (a page or a static file).
 */
export function createEndpointDispatcher({ apiTree = null, leafTree = null, findAction = null, onRequestError } = {}) {
  const reportError = async (err, request, routePath) => {
    console.error(`[swift-rust] ${request.method} ${routePath} failed:`, err?.stack ?? err);
    if (typeof onRequestError === "function") {
      try {
        await onRequestError(err, request, { routerKind: "App Router", routePath });
      } catch {}
    }
  };
  return async function dispatch(request) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (findAction && isActionRequest(request, pathname)) {
      const parsed = await parseActionRequest(request);
      if (parsed.error) return parsed.error;
      const fn = findAction(parsed.filePart, parsed.exportName);
      if (!fn) return Response.json({ ok: false, error: `Unknown server action: ${parsed.actionId}` }, { status: 404 });
      return runServerAction(fn, parsed, request, { exposeErrors: false });
    }
    const segments = routeSegments(pathname);
    const match = apiTree ? resolveApiTree(apiTree, segments) : null;
    if (!match && apiTree && segments[0] === "api") return json({ error: "Not found" }, 404);
    if (match) {
      try {
        return await invokeApiRoute(match.route, request, match.params);
      } catch (err) {
        await reportError(err, request, pathname);
        return json({ error: "Internal error" }, 500);
      }
    }
    if (leafTree) {
      const leaf = resolveLeafTree(leafTree, segments);
      if (leaf && (leaf.node.rpc || leaf.node.stream)) {
        const ctx = buildRouteCtx(request, url, leaf.params, Object.fromEntries(url.searchParams.entries()));
        try {
          if (leaf.node.rpc) {
            const res = await invokeRpc(leaf.node.rpc, request, ctx);
            if (res) return res;
          }
          if (leaf.node.stream) {
            const res = await invokeStream(leaf.node.stream, ctx);
            if (res) return res;
          }
        } catch (err) {
          await reportError(err, request, pathname);
          return leaf.node.rpc ? json({ error: "Internal error" }, 500) : new Response("Internal error", { status: 500 });
        }
      }
    }
    return null;
  };
}

/** Undoes a Vercel rewrite to the endpoints function (`?__sr_path=/api/...`). */
export async function restoreRewrittenRequest(request) {
  const url = new URL(request.url);
  const original = url.searchParams.get(REWRITE_PARAM);
  if (original == null) return request;
  url.searchParams.delete(REWRITE_PARAM);
  url.pathname = original.startsWith("/") ? original : `/${original}`;
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  return new Request(url, {
    method: request.method,
    headers: request.headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
  });
}

export async function nodeToWebRequest(req) {
  const proto =
    String(req.headers?.["x-forwarded-proto"] || (req.socket?.encrypted ? "https" : "http"))
      .split(",")[0]
      .trim() || "https";
  const host =
    String(req.headers?.["x-forwarded-host"] || req.headers?.host || "localhost")
      .split(",")[0]
      .trim() || "localhost";
  const rawUrl = req.url || "/";
  const fullUrl = /^https?:\/\//i.test(rawUrl)
    ? rawUrl
    : `${proto}://${host}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;

  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers || {})) {
    if (Array.isArray(v)) {
      for (const item of v) if (item != null) headers.append(k, String(item));
    } else if (v != null) {
      headers.set(k, String(v));
    }
  }

  const method = req.method || "GET";
  let body;
  if (method !== "GET" && method !== "HEAD") {
    const chunks = [];
    let total = 0;
    if (req[Symbol.asyncIterator]) {
      for await (const chunk of req) {
        const bytes =
          typeof chunk === "string"
            ? new TextEncoder().encode(chunk)
            : chunk instanceof Uint8Array
              ? chunk
              : new Uint8Array(chunk);
        chunks.push(bytes);
        total += bytes.byteLength;
      }
    }
    if (total > 0) {
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.byteLength;
      }
      body = merged;
    } else if (req.body != null) {
      if (typeof req.body === "string" || req.body instanceof Uint8Array) body = req.body;
      else if (typeof req.body === "object") body = JSON.stringify(req.body);
    }
  }

  return new Request(fullUrl, { method, headers, body });
}

export async function sendWebResponseToNode(webRes, res) {
  res.statusCode = webRes.status;
  const setCookies =
    typeof webRes.headers.getSetCookie === "function" ? webRes.headers.getSetCookie() : [];
  if (setCookies.length && typeof res.setHeader === "function") {
    res.setHeader("set-cookie", setCookies);
  }
  if (typeof res.setHeader === "function") {
    webRes.headers.forEach((v, k) => {
      if (k.toLowerCase() === "set-cookie" && setCookies.length) return;
      res.setHeader(k, v);
    });
  }
  if (!webRes.body || typeof res.write !== "function") {
    res.end(new Uint8Array(await webRes.arrayBuffer()));
    return;
  }
  const reader = webRes.body.getReader();
  res.on?.("close", () => reader.cancel().catch(() => {}));
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    res.write(value);
  }
  res.end();
}
