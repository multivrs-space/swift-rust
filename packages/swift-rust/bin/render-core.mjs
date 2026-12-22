// Page rendering shared by the dev server and the production route handler:
// nesting a page in its layouts, streaming it, and falling back to error.tsx.
import { syncIslandIds } from "./runtime/island-ids.mjs";
import {
  finalizeIslandHtml,
  hasIslands,
  segmentKey,
  serverErrorBoundary,
  serverSegment,
  withIslandMode,
} from "./runtime/island-ssr.mjs";

export const NAV_LOADING_HEADER = "x-swift-rust-loading";
export const REWRITE_HEADER = "x-swift-rust-rewrites";
export const MAX_REWRITES = 10;
const STREAM_GRACE_MS = 40;
const NAV_LOADING_DELAY_MS = 100;
const HIDDEN_ERROR_MESSAGE = "This page could not be shown.";

const delay = (ms, value) => new Promise((done) => setTimeout(done, ms, value));

/** notFound(), redirect(), rewrite() and friends: thrown to change the response, not failures. */
export function isControlFlowError(err) {
  const digest = err?.digest ? String(err.digest) : "";
  return (
    digest === "NOT_FOUND" ||
    digest.startsWith("REDIRECT") ||
    digest.startsWith("REWRITE") ||
    digest === "FORBIDDEN" ||
    digest === "UNAUTHORIZED" ||
    err?.__response instanceof Response ||
    err?.name === "NotFoundError" ||
    err?.name === "RedirectError" ||
    err?.name === "ForbiddenError" ||
    err?.name === "UnauthorizedError"
  );
}

/** A short id that is the same in the server log and on the page the visitor sees. */
export function errorDigest(err) {
  if (typeof err?.digest === "string" && err.digest) return err.digest;
  const text = `${err?.message ?? err}\n${String(err?.stack ?? "").split("\n").slice(0, 3).join("\n")}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return String(h >>> 0);
}

/** The error passed to error.tsx. Its text stays on the server unless `expose` is set. */
export function visibleError(err, expose) {
  const shown = new Error(expose ? String(err?.message ?? err) : HIDDEN_ERROR_MESSAGE);
  if (expose) {
    if (err?.name) shown.name = err.name;
    if (err?.stack) shown.stack = err.stack;
  } else shown.stack = `Error: ${HIDDEN_ERROR_MESSAGE}`;
  shown.digest = errorDigest(err);
  return shown;
}

const reload = () => {};
reload.$$srReload = true;

/**
 * Nests `tree` in the route's segments, innermost first: layout > template >
 * error > loading > page. A segment is `{ dir, params, layout?, template?,
 * loading?, errorIsland? }`; the first three build elements.
 */
export function composeTree(R, segments, tree, { from = segments.length - 1, skip = -1 } = {}) {
  let out = tree;
  for (let i = from; i >= 0; i--) {
    const s = segments[i];
    if (i !== skip) {
      if (s.loading) out = R.createElement(R.Suspense, { fallback: loadingElement(R, s) }, out);
      if (s.errorIsland) out = serverErrorBoundary(R, s.errorIsland, out);
    }
    if (s.template) out = s.template(out);
    if (s.layout) out = s.layout(out);
  }
  return out;
}

const loadingElement = (R, s) => serverSegment(R, segmentKey(s.dir, s.params, "loading"), s.loading());

const deepest = (segments, name) => {
  for (let i = segments.length - 1; i >= 0; i--) if (segments[i][name]) return i;
  return -1;
};

/** The route with its nearest loading.tsx in place of the page, or null. */
export function loadingTree(R, segments) {
  const at = deepest(segments, "loading");
  if (at === -1) return null;
  const placeholder = R.createElement(R.Suspense, { fallback: null }, loadingElement(R, segments[at]));
  return composeTree(R, segments, placeholder, { from: at, skip: at });
}

/** The route with its nearest not-found.tsx in place of the page, or null. */
export function notFoundTree(R, segments) {
  const at = deepest(segments, "notFound");
  if (at === -1) return null;
  const s = segments[at];
  const page = serverSegment(R, segmentKey(s.dir, s.params, "not-found"), s.notFound());
  return { at, tree: composeTree(R, segments, page, { from: at, skip: at }) };
}

/**
 * Renders the nearest error.tsx or error-recovery.tsx inside the layouts above
 * it. A boundary that fails itself (or whose layouts are what failed) gives way
 * to the next one up; null when none is left.
 */
export async function renderErrorBoundary(R, segments, err, { expose, render }) {
  const error = visibleError(err, expose);
  for (let i = segments.length - 1; i >= 0; i--) {
    const s = segments[i];
    for (const boundary of [s.error, s.recovery]) {
      if (!boundary) continue;
      const element = boundary({ error, reset: reload, retry: reload, attempt: 1 });
      const page = serverSegment(R, segmentKey(s.dir, s.params, "error"), element);
      try {
        return { at: i, html: await render(composeTree(R, segments, page, { from: i, skip: i })) };
      } catch {}
    }
  }
  return null;
}

/** Props for global-error.tsx, which replaces the whole document. */
export const globalErrorProps = (err, expose) => ({ error: visibleError(err, expose), reset: reload });

async function readText(reader, decoder) {
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    text += decoder.decode(value, { stream: true });
  }
}

// Errors from client components: React renders those again in the browser, so
// they don't fail the page. Remembered so a component that always fails on the
// server isn't looked into on every request.
const clientOnlyErrors = new Set();

async function renderWithoutIslands(R, edge, tree) {
  let caught = null;
  try {
    const stream = await edge.renderToReadableStream(withIslandMode(R, { slotsOnly: true }, tree), {
      signal: AbortSignal.timeout(10_000),
      onError(error) {
        caught ??= error;
      },
    });
    await stream.allReady;
    stream.cancel().catch(() => {});
  } catch (error) {
    caught ??= error;
  }
  return caught;
}

/** Finished HTML, with the ids the browser will compute for it. */
const withBrowserIds = (R, edge, html) =>
  syncIslandIds(html, R, async (element) => {
    const stream = await edge.renderToReadableStream(element, {
      signal: AbortSignal.timeout(10_000),
      progressiveChunkSize: Number.MAX_SAFE_INTEGER,
      onError() {},
    });
    await stream.allReady;
    return readText(stream.getReader(), new TextDecoder());
  });

const SHELL_END = /<(?:div|table|svg|math)\b[^>]*\bid="S:[0-9a-f]+"/;
const VISIBLE_FALLBACK = /<!--\$\?--><template id="B:[^"]*"><\/template>(?!<!--\/\$-->)/;

/**
 * Renders a tree to HTML. With `streaming`, a page that is still waiting for
 * data returns early: `html` is what can be shown now, placeholders included,
 * and `rest` yields the remainder. `onLate(err)` returns HTML to append when
 * the page fails (or calls notFound() / redirect()) after `html` was sent.
 */
export async function renderPage({ React: R, edge, tree, streaming = false, timeoutMs = 0, onLate, log = console.error }) {
  const mode = { islands: 0 };
  let control = null;
  let failure = null;
  let timedOut = null;
  const abort = new AbortController();
  const timer = timeoutMs
    ? setTimeout(() => {
        timedOut = new Error(`The page took longer than ${Math.round(timeoutMs / 1000)} seconds to render`);
        abort.abort(timedOut);
      }, timeoutMs)
    : null;

  let stream;
  try {
    stream = await edge.renderToReadableStream(withIslandMode(R, mode, tree), {
      signal: abort.signal,
      // Finished Suspense content stays in place: React otherwise moves large
      // boundaries to hidden nodes and scripts that rearrange the page.
      progressiveChunkSize: Number.MAX_SAFE_INTEGER,
      onError(error) {
        if (isControlFlowError(error)) control ??= error;
        else failure ??= { error };
        return errorDigest(error);
      },
    });
  } catch (err) {
    clearTimeout(timer);
    throw control ?? timedOut ?? err;
  }
  const settled = stream.allReady.then(
    () => true,
    (error) => {
      if (!control) failure ??= { error };
      return true;
    },
  );
  settled.then(() => clearTimeout(timer));

  // Throws when the server's own code failed; an error in a client component is
  // only logged. True when rendering again is worth it (the error went away).
  const check = async () => {
    if (control) throw control;
    if (timedOut) throw timedOut;
    if (!failure) return false;
    const { error } = failure;
    if (!mode.islands) throw error;
    const id = errorDigest(error);
    if (clientOnlyErrors.has(id)) return false;
    const serverError = await renderWithoutIslands(R, edge, tree);
    if (serverError) throw serverError;
    log(error);
    if (clientOnlyErrors.size > 500) clientOnlyErrors.clear();
    clientOnlyErrors.add(id);
    return true;
  };

  const done = streaming ? await Promise.race([settled, delay(STREAM_GRACE_MS, false)]) : await settled;
  const decoder = new TextDecoder();
  if (done || control || failure) {
    await settled;
    let again = false;
    try {
      again = await check();
    } catch (err) {
      stream.cancel().catch(() => {});
      throw err;
    }
    if (again) {
      stream.cancel().catch(() => {});
      return renderPage({ React: R, edge, tree, timeoutMs, log });
    }
    const html = finalizeIslandHtml(await readText(stream.getReader(), decoder));
    return { html: await withBrowserIds(R, edge, html), rest: null };
  }

  const reader = stream.getReader();
  let text = "";
  let next = reader.read();
  for (;;) {
    const chunk = await Promise.race([next, delay(0, null)]);
    if (!chunk) break;
    if (chunk.done) {
      next = null;
      break;
    }
    text += decoder.decode(chunk.value, { stream: true });
    next = reader.read();
  }
  const cut = text.search(SHELL_END);
  const shell = finalizeIslandHtml(cut === -1 ? text : text.slice(0, cut));
  let buffered = cut === -1 ? "" : text.slice(cut);

  // Nothing to show while waiting, so nothing is gained by sending it early:
  // hold it, and notFound() or an error can still set the status.
  if (!next || control || failure || !VISIBLE_FALLBACK.test(shell)) {
    if (next) {
      const chunk = await next;
      if (!chunk.done) buffered += decoder.decode(chunk.value, { stream: true }) + (await readText(reader, decoder));
    }
    await settled;
    await check();
    return { html: await withBrowserIds(R, edge, shell + finalizeIslandHtml(buffered)), rest: null };
  }

  async function* rest() {
    let finished = false;
    try {
      for (;;) {
        // Hold back an unfinished tag, so markers are always rewritten whole.
        const marker = buffered.lastIndexOf("<template data-sr-m");
        let ready = buffered.length;
        if (marker !== -1 && buffered.indexOf("</template>", marker) === -1) ready = marker;
        else {
          const tag = buffered.lastIndexOf("<");
          if (tag !== -1 && buffered.indexOf(">", tag) === -1) ready = tag;
        }
        if (ready) {
          yield finalizeIslandHtml(buffered.slice(0, ready));
          buffered = buffered.slice(ready);
        }
        const chunk = await next;
        if (chunk.done) break;
        buffered += decoder.decode(chunk.value, { stream: true });
        next = reader.read();
      }
      if (buffered) yield finalizeIslandHtml(buffered);
      finished = true;
      await settled;
      try {
        await check();
      } catch (err) {
        if (onLate) yield await onLate(err);
      }
    } finally {
      if (!finished) {
        abort.abort(new Error("The visitor left"));
        reader.cancel().catch(() => {});
      }
    }
  }
  return { html: shell, rest: rest() };
}

/** The contents of <body> when `html` is a whole document. */
export function bodyContents(html) {
  const open = html.match(/<body(?:\s[^>]*)?>/i);
  if (!open) return html;
  const end = html.lastIndexOf("</body>");
  return html.slice(open.index + open[0].length, end === -1 ? undefined : end);
}

const jsString = (value) => JSON.stringify(String(value)).replace(/</g, "\\u003c");

const SWAP_SOURCE =
  '(function(){var t=document.getElementById("__sr-late"),b=document.body,n=b.firstChild;' +
  'while(n&&!(n.nodeType===8&&n.data.indexOf("sr:end")===0)){var x=n.nextSibling;b.removeChild(n);n=x}' +
  "b.insertBefore(t.content,n);t.remove()})()";

/** Replaces a page that was already partly sent, e.g. with error.tsx. */
export const lateReplacement = (html, extra = "") =>
  `${extra}<template id="__sr-late">${bodyContents(html)}</template><script>${SWAP_SOURCE}</script>`;

/** Sends a visitor on from a page that was already partly sent. */
export const lateRedirect = (location) =>
  `<script>location.replace(${jsString(location)})</script>` +
  `<noscript><meta http-equiv="refresh" content="0;url=${String(location).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}" /></noscript>`;

function streamOf(parts) {
  const encoder = new TextEncoder();
  const iterator = parts[Symbol.asyncIterator]();
  return new ReadableStream({
    async pull(controller) {
      try {
        const { done, value } = await iterator.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      } catch (err) {
        controller.error(err);
      }
    },
    async cancel() {
      await iterator.return?.();
    },
  });
}

/**
 * The response body for a page that is still rendering. `doc` is the whole
 * document around what can be shown now; `rest` goes in before `</body>`.
 */
export function streamDocument({ doc, rest, bootTag = "" }) {
  const at = doc.lastIndexOf("</body>");
  async function* parts() {
    yield doc.slice(0, at);
    let needsBoot = false;
    const booted = hasIslands(doc);
    for await (const chunk of rest) {
      if (!booted && hasIslands(chunk)) needsBoot = true;
      yield chunk.replace("</body>", "").replace("</html>", "");
    }
    if (needsBoot) yield bootTag;
    yield doc.slice(at);
  }
  return streamOf(parts());
}

/** Closes a document React has only sent the start of. */
export const closeDocument = (html) => (/^\s*(?:<!doctype html>\s*)?<html[\s>]/i.test(html) && !html.includes("</body>") ? `${html}</body></html>` : html);

const nextDocumentComment = (info) => `<!--sr:next ${JSON.stringify(info).replace(/--/g, "-\\u002d").replace(/>/g, "\\u003e")}-->`;

/**
 * Answers a navigation from the browser runtime. When the page isn't ready
 * shortly, the reply is two documents: the route with loading.tsx, then the page.
 * `headers()` gives the headers of that reply.
 */
export async function respondWithLoading({ page, loadingDocument, headers }) {
  const first = await Promise.race([page.then(() => true, () => true), delay(NAV_LOADING_DELAY_MS, false)]);
  if (first) return page;
  const loading = await loadingDocument().catch(() => null);
  if (!loading) return page;
  const sent = new Headers(headers());
  sent.set(NAV_LOADING_HEADER, "1");
  async function* parts() {
    yield `${loading}<!--sr:page-->`;
    const response = await page;
    const location = response.headers.get("location");
    // A rewrite, or cookies set too late to go out here: load the page itself.
    const reload = Boolean(response.rewrite) || response.headers.getSetCookie().some((c) => !sent.getSetCookie().includes(c));
    yield nextDocumentComment({ status: response.status, reload, ...(location ? { redirect: location } : {}) });
    if (!reload && !location) yield await response.text();
  }
  return new Response(streamOf(parts()), { headers: sent });
}

export const wantsLoading = (request) => request?.method === "GET" && request.headers.get(NAV_LOADING_HEADER) === "1";
export const isNavigation = (request) => request?.headers?.get?.("x-swift-rust-nav") === "1";

/** Where rewrite(to) points, keeping the visitor's query unless `to` has its own. */
export function rewriteTarget(to, url) {
  const target = new URL(to, url);
  if (target.origin !== url.origin) {
    throw new Error(`rewrite("${to}") points at another site. Use redirect(), or fetch it in a route.ts.`);
  }
  if (!target.search) target.search = url.search;
  return target;
}

export function rewrittenRequest(request, target) {
  const init = { method: request.method, headers: request.headers, signal: request.signal };
  if (request.method !== "GET" && request.method !== "HEAD" && request.body) {
    init.body = request.body;
    init.duplex = "half";
  }
  return new Request(target, init);
}

/** Runs loaders side by side. `ctx.parent()` resolves to the data of the loader one level up. */
export function runLoaders(loaders, ctx) {
  const running = [];
  for (const [i, run] of loaders.entries()) {
    const parent = () => (i ? running[i - 1] : Promise.resolve(undefined));
    const result = Promise.resolve().then(() => run({ ...ctx, parent }));
    result.catch(() => {});
    running.push(result);
  }
  return Promise.all(running);
}

/** Picks the component of a variant.tsx for this visitor. */
export async function pickVariant(mod, ctx) {
  if (!mod?.variants || typeof mod.variants !== "object") return null;
  const names = Object.keys(mod.variants);
  const asked = (typeof mod.assign === "function" && mod.assign(ctx)) || ctx.locals.get("bucket") || ctx.cookies.get("bucket");
  const load = mod.variants[names.includes(asked) ? asked : names[0]];
  if (typeof load !== "function") return null;
  const loaded = await load();
  return loaded?.default ?? loaded;
}

/** `export const revalidate` / `dynamic` of a page, as the config they stand for. */
export function pageRenderExports(mod) {
  const out = {};
  if (typeof mod?.revalidate === "number") {
    out.revalidate = mod.revalidate;
    out.dynamic = true;
  }
  if (mod?.dynamic === "force-dynamic") out.dynamic = true;
  if (mod?.dynamic === "force-static" || mod?.dynamic === "error") out.dynamic = false;
  return out;
}

export function errorDocument(digest) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" /><title>Something went wrong</title></head>
<body><main style="font-family:system-ui,sans-serif;max-width:32rem;margin:0 auto;padding:4rem 1.5rem">
<h1>Something went wrong</h1><p>This page could not be shown. Try again in a moment.</p><p style="opacity:.6">Error ${digest}</p>
</main></body></html>`;
}

/**
 * Throws the RouteControl object a proxy, guard or action returned; a plain
 * Response counts as one.
 */
export function applyControl(c) {
  if (c instanceof Response) throw Object.assign(new Error("response"), { __response: c });
  if (!c || typeof c !== "object" || typeof c.kind !== "string") return;
  const thrown = (props) => {
    throw Object.assign(new Error(`route control: ${c.kind}`), props);
  };
  if (c.kind === "redirect" && c.to) thrown({ digest: `REDIRECT;${c.status || 307};${c.to}` });
  if (c.kind === "rewrite" && c.to) thrown({ digest: `REWRITE;${c.to}` });
  if (c.kind === "notFound") thrown({ digest: "NOT_FOUND" });
  if (c.kind === "response" && c.response) thrown({ __response: c.response });
  if (c.kind === "error") throw c.error ?? new Error("route error");
}
