import { expect } from "bun:test";

const SECRET = "secret internal detail";

type Page = { status: number; html: string; headers: Headers };

async function open(base: string, path: string, init: RequestInit = {}): Promise<Page> {
  const res = await fetch(base + path, { redirect: "manual", ...init });
  return { status: res.status, html: await res.text(), headers: res.headers };
}

/** Reads a response as it arrives: [milliseconds since the request, text so far]. */
async function readStream(base: string, path: string, headers: Record<string, string> = {}) {
  const start = performance.now();
  const res = await fetch(base + path, { headers });
  const reader = res.body?.getReader();
  if (!reader) throw new Error("no body");
  const decoder = new TextDecoder();
  const seen: [number, string][] = [];
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    seen.push([performance.now() - start, text]);
  }
  return { status: res.status, headers: res.headers, text, first: seen[0]?.[1] ?? "" };
}

const count = (text: string, part: string) => text.split(part).length - 1;

type PageCheck = [name: string, run: (base: string, dev: boolean) => Promise<void>];

/** What pages must do the same way in development and in a finished build. */
export const PAGE_CHECKS: PageCheck[] = [
  [
    "error.tsx shows inside its layout, with status 500",
    async (base, dev) => {
      for (const path of ["/boundary/fail", "/boundary/inside"]) {
        const { status, html } = await open(base, path);
        expect(status).toBe(500);
        expect(html).toContain("data-boundary-layout");
        expect(html).toContain("data-error-page");
        expect(html.includes(SECRET)).toBe(dev);
      }
    },
  ],
  [
    "global-error.tsx replaces the document when no error.tsx is nearer",
    async (base, dev) => {
      const { status, html } = await open(base, "/crash");
      expect(status).toBe(500);
      expect(html.includes("data-global-error")).toBe(!dev);
      expect(html.includes(SECRET)).toBe(dev);
      if (!dev) expect(count(html, "<html")).toBe(1);
    },
  ],
  [
    "loading.tsx is sent before the page is ready",
    async (base) => {
      const { status, first, text } = await readStream(base, "/slow/ok");
      expect(status).toBe(200);
      expect(first).toContain("data-slow-loading");
      expect(first).toContain("data-slow-layout");
      expect(first).not.toContain("data-slow-page");
      expect(text).toContain('data-slow-page="ok"');
      expect(text).not.toContain("data-sr-m=");
      expect(count(text, "</body>")).toBe(1);
      expect(count(text, "/boot.js")).toBe(1);
    },
  ],
  [
    "search engines get the finished page",
    async (base, dev) => {
      if (dev) return;
      const { text } = await readStream(base, "/slow/ok", { "user-agent": "Googlebot/2.1" });
      expect(text).toContain('data-slow-page="ok"');
      expect(text).not.toContain("data-slow-loading");
    },
  ],
  [
    "a page that fails, is missing or moves after loading.tsx was sent",
    async (base, dev) => {
      const broken = await readStream(base, "/slow/broken");
      expect(broken.first).toContain("data-slow-loading");
      expect(broken.text).toContain("data-error-page");
      expect(broken.text.includes(SECRET)).toBe(dev);
      expect((await readStream(base, "/slow/missing")).text).toContain("data-slow-not-found");
      expect((await readStream(base, "/slow/moved")).text).toContain("location.replace(");
    },
  ],
  [
    "a navigation gets loading.tsx, then the page",
    async (base) => {
      const headers = { "x-swift-rust-nav": "1", "x-swift-rust-loading": "1" };
      const { first, text, headers: sent } = await readStream(base, "/slow/ok", headers);
      expect(sent.get("x-swift-rust-loading")).toBe("1");
      expect(first).toContain("data-slow-loading");
      expect(first).not.toContain("data-slow-page");
      const [loading, page] = text.split("<!--sr:page-->");
      expect(loading).toContain("</html>");
      expect(page).toStartWith('<!--sr:next {"status":200');
      expect(page).toContain('data-slow-page="ok"');
      expect(page).not.toContain("data-slow-loading");
      const quick = await readStream(base, "/item/1", headers);
      expect(quick.headers.get("x-swift-rust-loading")).toBeNull();
    },
  ],
  [
    "notFound() uses the nearest not-found.tsx",
    async (base) => {
      const { status, html } = await open(base, "/slow/gone");
      expect(status).toBe(404);
      expect(html).toContain("data-slow-not-found");
      expect(html).toContain("data-slow-layout");
    },
  ],
  [
    "rewrite() shows another route once, keeping cookies",
    async (base) => {
      const old = await open(base, "/old");
      expect(old.status).toBe(200);
      expect(old.html).toContain("from-old");
      expect(old.headers.getSetCookie().filter((c) => c.startsWith("seen=old"))).toHaveLength(1);
      expect((await open(base, "/loop")).html).toContain("data-loop-page");
      expect((await open(base, "/spin")).status).toBe(500);
      const alias = await open(base, "/alias");
      expect([alias.status, alias.html.includes("headed")]).toEqual([200, true]);
    },
  ],
  [
    "a page can redirect without a runtime directive",
    async (base) => {
      const { status, headers } = await open(base, "/moved");
      expect(status).toBe(308);
      expect(headers.get("location")).toEndWith("/item/new");
    },
  ],
  [
    "<form action={serverAction}> works without JavaScript",
    async (base) => {
      const { html } = await open(base, "/notes");
      const form = html.match(/<form[^>]*>/)?.[0] ?? "";
      expect(form).toContain('action="/_swift-rust/action"');
      expect(form).toContain('method="POST"');
      const body = new FormData();
      for (const [, name, value] of html
        .slice(0, html.indexOf("</form>"))
        .matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)"/g)) {
        body.set(name ?? "", (value ?? "").replaceAll("&quot;", '"'));
      }
      body.set("text", "buy milk");
      const sent = await open(base, "/_swift-rust/action", {
        method: "POST",
        body,
        headers: { accept: "text/html", referer: `${base}/notes` },
      });
      expect(sent.status).toBe(303);
      expect(sent.headers.get("location")).toBe(`${base}/notes`);
      expect((await open(base, "/notes")).html).toContain("tagged: buy milk (text)");
    },
  ],
  [
    "action.ts can set cookies and answer with a Response",
    async (base) => {
      const post = (plan: string) =>
        open(base, "/signup", { method: "POST", body: new URLSearchParams({ plan }) });
      const pro = await post("pro");
      expect(pro.html).toContain('data-plan="pro"');
      expect(pro.headers.getSetCookie()).toEqual(["plan=pro; Max-Age=60; Path=/; HttpOnly"]);
      const raw = await post("json");
      expect([raw.status, raw.html]).toEqual([202, "made by action"]);
      expect(raw.headers.getSetCookie()).toHaveLength(1);
    },
  ],
  [
    "ctx.parent() resolves to the parent loader's data",
    async (base) => {
      expect((await open(base, "/family/child")).html).toContain('data-name="Ada Lovelace"');
    },
  ],
  [
    "config.ts headers and revalidation reach prerendered and request-time pages",
    async (base) => {
      expect((await open(base, "/headed")).headers.get("x-demo")).toBe("yes");
      const live = (await open(base, "/headed/live")).headers;
      expect(live.get("x-demo")).toBe("yes");
      expect(live.get("cache-control")).toContain("s-maxage=60");
      const kept = (await open(base, "/static-ok")).headers;
      expect(kept.get("cache-control")).toContain("s-maxage=31536000");
    },
  ],
  [
    "dynamic and revalidate exports",
    async (base) => {
      const made = async () => (await open(base, "/fresh")).html.match(/data-made="([^"]+)"/)?.[1];
      expect(await made()).not.toBe(await made());
      expect((await open(base, "/timed")).headers.get("cache-control")).toContain("s-maxage=30");
    },
  ],
  [
    "variant.tsx picks a component",
    async (base) => {
      expect((await open(base, "/ab")).html).toMatch(/data-variant="true">A</);
      expect((await open(base, "/ab?v=b")).html).toMatch(/data-variant="true">B</);
    },
  ],
  [
    '"use cache" remembers results',
    async (base) => {
      const value = async () =>
        (await open(base, "/remembered")).html.match(/data-count="(\d+)"/)?.[1];
      const first = await value();
      expect(first).toBeDefined();
      expect(await value()).toBe(first);
    },
  ],
  [
    "a page below a [param] folder",
    async (base) => {
      expect((await open(base, "/item/7/edit")).html).toContain('data-edit="7"');
    },
  ],
  [
    "manifest.ts",
    async (base) => {
      const { status, html } = await open(base, "/manifest.webmanifest");
      expect(status).toBe(200);
      expect(JSON.parse(html).name).toBe("Fixture");
      for (const path of ["/", "/item/1"]) {
        expect((await open(base, path)).html).toContain('<link rel="manifest"');
      }
    },
  ],
];

export const SOUND_TYPES = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  wav: "audio/wav",
  flac: "audio/flac",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/ogg",
  weba: "audio/webm",
};

export async function expectSoundTypes(base: string) {
  for (const [extension, type] of Object.entries(SOUND_TYPES)) {
    const { status, headers } = await open(base, `/sounds/tone.${extension}`);
    expect([extension, status, headers.get("content-type")]).toEqual([extension, 200, type]);
  }
}
