// Swift-Rust client navigator — turns full-page loads into SPA navigation for
// <a>/<Link>. Intercepts same-origin clicks, fetches the destination HTML and
// hands it to the client runtime, which re-renders the hydrated page in place
// so layouts and their client state stay mounted. Pages without a runtime get
// their <body> swapped. Also syncs <title>/meta and manages history. Ships in
// dev and in the build output (NOT dev-only like the HMR client).
(() => {
  // The client runtime may create __SR_NAV__ first; only bail if a navigator ran.
  if (window.__SR_NAV__ && window.__SR_NAV__.navigate) return;
  const nav = (window.__SR_NAV__ = window.__SR_NAV__ || {});
  nav.cache = new Map();
  nav.inflight = new Map();
  const ORIGIN = location.origin;
  const MAX_CACHE = 32;

  function withoutHash(href) {
    const i = href.indexOf("#");
    return i === -1 ? href : href.slice(0, i);
  }
  // The document URL last rendered, so hash-only history moves aren't treated
  // as navigations.
  let rendered = withoutHash(location.href);

  function internalAnchor(a) {
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return null;
    if (a.dataset.srNoNav !== undefined) return null;
    const raw = a.getAttribute("href");
    if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return null;
    let url;
    try {
      url = new URL(a.href, location.href);
    } catch {
      return null;
    }
    if (url.origin !== ORIGIN) return null;
    return url;
  }

  function remember(key, page) {
    if (nav.cache.size >= MAX_CACHE) nav.cache.delete(nav.cache.keys().next().value);
    nav.cache.set(key, page);
  }

  // Reads a page. One that takes a while arrives as two documents with
  // comments between them: the route with its loading.tsx, then the page.
  const PAGE_FOLLOWS = "<!--sr:page-->";
  async function readPage(res, url, onLoading) {
    if (!onLoading) return { html: await res.text(), url, ok: res.ok };
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = "";
    let shown = false;
    for (;;) {
      const { done, value } = await reader.read();
      text += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const at = shown ? -1 : text.indexOf(PAGE_FOLLOWS);
      if (at !== -1) {
        onLoading(text.slice(0, at));
        text = text.slice(at + PAGE_FOLLOWS.length);
        shown = true;
      }
      if (done) break;
    }
    const head = text.match(/^<!--sr:next (.*?)-->/);
    const info = head ? JSON.parse(head[1]) : { reload: true };
    if (info.reload) throw new Error("nav needs a full load");
    if (info.redirect) return { redirect: new URL(info.redirect, url).href };
    return { html: text.slice(head[0].length), url, ok: info.status < 500 };
  }

  // Fetch (and cache) a route's HTML as { html, url } (url after redirects).
  // Deduped per URL so prefetch + click share. `onLoading(html)` is called when
  // there is a loading.tsx to show in the meantime.
  function fetchDoc(url, fresh, onLoading) {
    const fromPath = location.pathname;
    const key = fromPath + "->" + withoutHash(url);
    if (fresh) nav.cache.delete(key);
    else if (nav.cache.has(key)) return Promise.resolve(nav.cache.get(key));
    if (nav.inflight.has(key)) return nav.inflight.get(key);
    const p = fetch(withoutHash(url), {
      headers: {
        "x-swift-rust-nav": "1",
        "x-swift-rust-from": fromPath,
        ...(onLoading ? { "x-swift-rust-loading": "1" } : {}),
      },
      credentials: "same-origin",
      cache: fresh ? "no-store" : "default",
    })
      .then((res) => {
        if (!res.ok && res.status !== 404) throw new Error("nav fetch " + res.status);
        const finalUrl = res.redirected && res.url ? res.url : url;
        if (new URL(finalUrl).origin !== ORIGIN) throw new Error("nav redirected off-site");
        return readPage(res, finalUrl, res.headers.has("x-swift-rust-loading") ? onLoading : null);
      })
      .then((page) => {
        nav.inflight.delete(key);
        if (page.redirect) {
          if (new URL(page.redirect).origin !== ORIGIN) throw new Error("nav redirected off-site");
          return fetchDoc(page.redirect, fresh);
        }
        if (page.ok) remember(key, page);
        return page;
      })
      .catch((err) => {
        nav.inflight.delete(key);
        throw err;
      });
    nav.inflight.set(key, p);
    return p;
  }
  nav.prefetch = (url) => fetchDoc(new URL(url, location.href).href).catch(() => {});

  // Scripts inserted via DOM cloning don't execute; clone them into fresh nodes.
  // Used only for pages without a client runtime (their <body> is swapped).
  function runScripts(root) {
    for (const old of root.querySelectorAll("script")) {
      const s = document.createElement("script");
      for (const att of old.attributes) s.setAttribute(att.name, att.value);
      s.textContent = old.textContent;
      old.replaceWith(s);
    }
  }

  // transition.tsx → wrap the DOM swap in the View Transitions API. Config is
  // injected as window.__SR_TRANSITION__ = { type, duration }. Falls back to a
  // plain swap when unsupported, type "none", or reduced-motion is requested.
  function injectTransitionStyle() {
    if (document.getElementById("__sr-transition-style")) return;
    const s = document.createElement("style");
    s.id = "__sr-transition-style";
    s.textContent =
      "::view-transition-old(root),::view-transition-new(root){animation-duration:var(--sr-transition-duration,250ms)}" +
      'html[data-sr-transition="slide"]::view-transition-old(root){animation-name:sr-vt-slide-out}' +
      'html[data-sr-transition="slide"]::view-transition-new(root){animation-name:sr-vt-slide-in}' +
      "@keyframes sr-vt-slide-out{to{opacity:0;transform:translateX(-24px)}}" +
      "@keyframes sr-vt-slide-in{from{opacity:0;transform:translateX(24px)}}";
    (document.head || document.documentElement).appendChild(s);
  }

  async function withTransition(apply) {
    const t = window.__SR_TRANSITION__;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!t || !t.type || t.type === "none" || reduce || typeof document.startViewTransition !== "function") {
      apply();
      return;
    }
    const root = document.documentElement;
    root.dataset.srTransition = t.type;
    if (t.duration) root.style.setProperty("--sr-transition-duration", t.duration + "ms");
    try {
      const vt = document.startViewTransition(() => apply());
      await vt.finished;
    } catch {
      // DOM was already updated inside the callback; nothing to recover.
    } finally {
      delete root.dataset.srTransition;
    }
  }

  // Route metadata renders between <!--sr:meta--> and <!--/sr:meta--> in the head.
  function metadataRange(head) {
    let start = null;
    for (const node of Array.from(head.childNodes)) {
      if (node.nodeType !== 8) continue;
      if (node.data === "sr:meta") start = node;
      else if (node.data === "/sr:meta" && start) return [start, node];
    }
    return null;
  }

  function swapMetadata(doc) {
    const current = metadataRange(document.head);
    const next = metadataRange(doc.head);
    if (!current || !next) return false;
    let node = current[0].nextSibling;
    while (node && node !== current[1]) {
      const after = node.nextSibling;
      node.remove();
      node = after;
    }
    for (let n = next[0].nextSibling; n && n !== next[1]; n = n.nextSibling) {
      current[1].before(document.importNode(n, true));
    }
    return true;
  }

  function syncHead(doc) {
    const title = doc.querySelector("title");
    if (title) document.title = title.textContent || document.title;
    const swapped = swapMetadata(doc);
    const metaSelectors = swapped
      ? []
      : [
          'meta[name="description"]',
          'meta[name="keywords"]',
          'meta[name="robots"]',
          'meta[name="googlebot"]',
          'meta[property^="og:"]',
          'meta[property^="article:"]',
          'meta[name^="twitter:"]',
          'link[rel="canonical"]',
          'link[rel="alternate"][hreflang]',
        ];
    const selectors = [
      ...metaSelectors,
      'link[data-swift-rust-google-font]',
      'style[data-swift-rust-google-font]',
      'style[data-swift-rust-google-fonts]',
      'style[data-swift-rust-local-font]',
      'style[data-swift-rust-local-fonts]',
    ];
    for (const sel of selectors) {
      document.head.querySelectorAll(sel).forEach((m) => m.remove());
      doc.head.querySelectorAll(sel).forEach((m) => document.head.appendChild(m.cloneNode(true)));
    }
  }

  function preservedScrollElements(root = document) {
    return Array.from(root.querySelectorAll("[data-sr-scroll-preserve]"));
  }

  function scrollStorageKey(element, index) {
    const name = element.getAttribute("data-sr-scroll-preserve") || String(index);
    return `__sr_scroll_${name}`;
  }

  function capturePreservedScroll() {
    const positions = new Map();
    preservedScrollElements().forEach((element, index) => {
      const key = scrollStorageKey(element, index);
      positions.set(key, element.scrollTop);
      try {
        sessionStorage.setItem(key, String(element.scrollTop));
      } catch {}
    });
    return positions;
  }

  function restorePreservedScroll(positions = new Map()) {
    preservedScrollElements().forEach((element, index) => {
      const key = scrollStorageKey(element, index);
      let value = positions.get(key);
      if (value == null) {
        try {
          value = Number(sessionStorage.getItem(key));
        } catch {}
      }
      if (Number.isFinite(value)) element.scrollTop = value;
    });
  }

  // pending.tsx overlay: revealed only if a navigation outlasts the threshold,
  // so fast (cached) navigations don't flash it.
  let pendingTimer = null;
  function showPending() {
    const el = document.getElementById("__sr-pending");
    if (el) el.hidden = false;
  }
  function clearPending() {
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    const el = document.getElementById("__sr-pending");
    if (el) el.hidden = true;
  }

  // Full page load, for when the runtime can't render the next page in place
  // (new deployment, unknown island, fetch failure).
  // A link can be clicked while the page it is on is still being hydrated.
  function hydrated() {
    if (nav.runtime) return Promise.resolve(true);
    return new Promise((resolve) => {
      window.addEventListener("sr:hydrated", () => resolve(true), { once: true });
      setTimeout(() => resolve(false), 2000);
    });
  }

  function hardNavigate(href, push, replace) {
    if (!push && withoutHash(href) === withoutHash(location.href)) location.reload();
    else if (replace || !push) location.replace(href);
    else location.assign(href);
  }

  function scrollAfterNavigation(href, scroll) {
    const hash = new URL(href).hash;
    if (hash) {
      let target = null;
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {}
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    if (scroll) window.scrollTo(0, 0);
  }

  async function navigate(href, { push = true, scroll = true, replace = false, fresh = false } = {}) {
    nav.active = href;
    if (pendingTimer) clearTimeout(pendingTimer);
    const delay = typeof window.__SR_NAV_PENDING_DELAY === "number" ? window.__SR_NAV_PENDING_DELAY : 120;
    pendingTimer = setTimeout(showPending, delay);
    window.dispatchEvent(new CustomEvent("sr:navigate-start", { detail: { url: href } }));
    let entered = false; // the address bar already shows the new page
    const enter = (target) => {
      if (push && !entered) {
        if (replace) history.replaceState({ srNav: true }, "", target);
        else history.pushState({ srNav: true }, "", target);
      } else if (withoutHash(target) !== withoutHash(location.href)) {
        history.replaceState({ srNav: true }, "", target);
      }
      entered = true;
      rendered = withoutHash(location.href);
    };
    const fail = () => {
      clearPending();
      hardNavigate(href, push && !entered, replace);
    };
    let loading = Promise.resolve();
    const showLoading = (html) => {
      loading = (async () => {
        if (!window.__SR_RUNTIME__ || !(await hydrated())) return;
        const commit = await nav.runtime.prepare(new DOMParser().parseFromString(html, "text/html"));
        if (!commit || nav.active !== href) return;
        enter(href);
        commit();
        clearPending();
        if (scroll) window.scrollTo(0, 0);
      })().catch(() => {});
    };
    let page;
    try {
      page = await fetchDoc(href, fresh, showLoading);
      await loading;
    } catch {
      if (nav.active === href) fail();
      return;
    }
    if (nav.active !== href) return; // superseded by a newer navigation
    const doc = new DOMParser().parseFromString(page.html, "text/html");
    if (!doc.body) {
      fail();
      return;
    }
    // A hydrated page re-renders in place; the runtime returns null when it
    // can't (another deployment's build, an island it has no bundle for).
    let commit = null;
    if (window.__SR_RUNTIME__) {
      if (!(await hydrated())) {
        if (nav.active === href) fail();
        return;
      }
      commit = await nav.runtime.prepare(doc);
      if (nav.active !== href) return;
      if (!commit) {
        fail();
        return;
      }
    }
    // Keep the hash the link asked for when the server didn't redirect.
    const target = page.url === href || withoutHash(page.url) === withoutHash(href) ? href : page.url;
    // History moves first so hooks read the new location while rendering.
    enter(target);
    const preservedScroll = capturePreservedScroll();
    const apply = commit
      ? () => {
          commit();
          syncHead(doc);
          restorePreservedScroll(preservedScroll);
        }
      : () => {
          document.body.replaceWith(doc.body);
          syncHead(doc);
          restorePreservedScroll(preservedScroll);
          runScripts(document.body);
        };
    await withTransition(apply);
    scrollAfterNavigation(target, scroll);
    clearPending();
    window.dispatchEvent(new CustomEvent("sr:navigate-end", { detail: { url: target } }));
  }
  nav.navigate = navigate;

  document.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest("a");
      const url = internalAnchor(a);
      if (!url) return;
      // Same document, different #hash: the browser scrolls natively.
      if (url.hash && withoutHash(url.href) === withoutHash(location.href)) return;
      e.preventDefault();
      if (url.href === location.href) return;
      navigate(url.href, {
        push: true,
        scroll: a.dataset.srScroll !== "false",
        replace: a.dataset.srReplace === "true",
      });
    },
    false,
  );

  window.addEventListener("popstate", () => {
    // Hash-only moves (in-page anchors) keep the current page.
    if (withoutHash(location.href) === rendered) return;
    rendered = withoutHash(location.href);
    navigate(location.href, { push: false, scroll: false });
  });

  // ── Prefetch (prefetch.ts) ────────────────────────────────────────────────
  // Strategy comes from the per-route prefetch.ts, injected as
  // window.__SR_PREFETCH__ = { strategy, margin? }. Default: "hover".
  // Per-link opt-out via data-sr-prefetch="false".
  function strategy() {
    const c = window.__SR_PREFETCH__;
    return (c && c.strategy) || "hover";
  }
  function prefetchableURL(a) {
    if (!a || a.dataset.srPrefetch === "false") return null;
    return internalAnchor(a);
  }
  function intent(e) {
    if (strategy() !== "hover") return;
    const a = e.target.closest && e.target.closest("a");
    const url = prefetchableURL(a);
    if (url && url.href !== location.href) nav.prefetch(url.href);
  }
  document.addEventListener("mouseover", intent, { passive: true });
  document.addEventListener("focusin", intent);
  document.addEventListener("touchstart", intent, { passive: true });

  let io = null;
  function scanViewport() {
    if (io) {
      io.disconnect();
      io = null;
    }
    if (strategy() !== "viewport" || !("IntersectionObserver" in window)) return;
    const margin = (window.__SR_PREFETCH__ && window.__SR_PREFETCH__.margin) || "200px";
    io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const url = prefetchableURL(en.target);
          if (url && url.href !== location.href) nav.prefetch(url.href);
          io.unobserve(en.target);
        }
      },
      { rootMargin: margin },
    );
    document.querySelectorAll("a[href]").forEach((a) => {
      if (prefetchableURL(a)) io.observe(a);
    });
  }
  window.addEventListener("sr:navigate-end", scanViewport);
  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        restorePreservedScroll();
        scanViewport();
      },
      { once: true },
    );
  } else {
    restorePreservedScroll();
    scanViewport();
  }

  injectTransitionStyle();
})();
