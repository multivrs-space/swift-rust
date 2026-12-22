import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { expectIsolatedRouteContext } from "./endpoint-contract";
import { PAGE_CHECKS, SOUND_TYPES } from "./page-contract";

const ROOT = join(import.meta.dir, "..", "..");
const FIX = join(import.meta.dir, "..", "fixtures", "app");
const BUILD = join(ROOT, "packages", "swift-rust", "bin", "build.mjs");
const OUT = join(FIX, ".vercel", "output");
const STATIC = join(OUT, "static");
const FN = join(OUT, "functions");

const readStatic = (p: string) => readFileSync(join(STATIC, p), "utf8");
const readJson = (p: string) => JSON.parse(readFileSync(p, "utf8"));

const listFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory()
      ? listFiles(full)
      : [relative(OUT, full).split(sep).join("/")];
  });

beforeAll(() => {
  const { VERCEL: _ignored, ...env } = process.env;
  const r = spawnSync("bun", [BUILD], {
    cwd: FIX,
    encoding: "utf8",
    env: { ...env, VERCEL: "1" },
  });
  if (r.status !== 0) throw new Error(`fixture build failed:\n${r.stdout}\n${r.stderr}`);
}, 90_000);

describe("VERCEL=1 selects the Vercel target (pinned output)", () => {
  test("emits exactly the Build Output API v3 file set", () => {
    const files = listFiles(OUT).sort();
    const client = files.filter((f) => f.startsWith("static/_swift-rust/client/"));
    const fonts = files.filter((f) => f.startsWith("static/_swift-rust/fonts/"));
    const rest = files.filter((f) => !client.includes(f) && !fonts.includes(f));
    // One client bundle per build: boot script, runtime, modules and shared chunks.
    expect(new Set(client.map((f) => f.split("/")[3])).size).toBe(1);
    expect(client.some((f) => f.endsWith("/boot.js"))).toBe(true);
    expect(fonts.length).toBeGreaterThan(0);
    const funcs = [
      "_swift-rust/endpoints",
      "ab",
      "alias",
      "boundary/click",
      "boundary/fail",
      "boundary/inside",
      "crash",
      "ctx/[id]",
      "dash",
      "docs/[[...slug]]",
      "family/child",
      "feed/preview/[id]",
      "fresh",
      "headed/live",
      "item/[id]",
      "item/[id]/edit",
      "loop",
      "meta/[slug]",
      "missing/[slug]",
      "moved",
      "notes",
      "old",
      "photo/[id]",
      "remembered",
      "serveraction-ssr",
      "shared/p/[id]",
      "shop",
      "signup",
      "slow/[id]",
      "spin",
      "static-bad",
      "timed",
      "widget",
    ];
    const pages = [
      "_public/index.html",
      "cached/index.html",
      "counter/index.html",
      "feed/index.html",
      "gallery/index.html",
      "grouped/index.html",
      "headed/index.html",
      "ids/index.html",
      "index.html",
      "meta/absolute/index.html",
      "meta/index.html",
      "ppr-demo/index.html",
      "safe-html-demo/index.html",
      "scriptdemo/index.html",
      "serveraction/index.html",
      "shared/client/index.html",
      "shared/one/index.html",
      "shared/two/index.html",
      "static-ok/index.html",
      "templated/index.html",
      "usecache/index.html",
    ];
    const runtime = [
      "bun-version.mjs",
      "client-runtime.mjs",
      "fn-core.mjs",
      "framework-version.mjs",
      "hmr-client.js",
      "html-tree.mjs",
      "island-ids.mjs",
      "island-ssr.mjs",
      "metadata.mjs",
      "navigator.js",
      "path-specifier.mjs",
      "route-context.mjs",
    ];
    const expected = [
      "config.json",
      ...funcs.flatMap((f) =>
        [".vc-config.json", "index.js", "package.json"].map((n) => `functions/${f}.func/${n}`),
      ),
      "static/404.html",
      "static/manifest.webmanifest",
      "static/robots.txt",
      "static/sitemap.xml",
      ...pages.map((p) => `static/${p}`),
      ...Object.keys(SOUND_TYPES).map((extension) => `static/sounds/tone.${extension}`),
      ...runtime.map((r) => `static/_swift-rust/${r}`),
    ].sort();
    expect(rest).toEqual(expected);
  });
  test("config.json routes", () => {
    const routes = readJson(join(OUT, "config.json")).routes;
    const cache = { "Cache-Control": "public, max-age=31536000, immutable" };
    expect(routes.slice(0, 3)).toEqual([
      { src: "/_swift-rust/static/(.*)", headers: cache },
      { src: "/_swift-rust/client/(.*)", headers: cache },
      { src: "/fonts/(.*)", headers: cache },
    ]);
    expect(routes.slice(-2)).toEqual([
      { handle: "filesystem" },
      { src: "^(.*)$", status: 404, dest: "/404.html" },
    ]);
    const fnRoutes = routes
      .slice(3, -2)
      .sort((a: { src: string }, b: { src: string }) => a.src.localeCompare(b.src));
    expect(fnRoutes).toEqual([
      { src: "^(/calc/?)$", dest: "/_swift-rust/endpoints?__sr_path=$1" },
      { src: "^(/dl/[^/]+/?)$", dest: "/_swift-rust/endpoints?__sr_path=$1" },
      { src: "^(/events/?)$", dest: "/_swift-rust/endpoints?__sr_path=$1" },
      { src: "^(/hello\\.txt/?)$", dest: "/_swift-rust/endpoints?__sr_path=$1" },
      {
        src: "^/_swift-rust/action/?$",
        dest: "/_swift-rust/endpoints?__sr_path=/_swift-rust/action",
      },
      { src: "^/api(/.*)?$", dest: "/_swift-rust/endpoints?__sr_path=/api$1" },
      { src: "^/ctx/([^/]+)/?$", dest: "/ctx/[id]?__sr_p0=$1" },
      { src: "^/docs(?:/(.*))?/?$", dest: "/docs/[[...slug]]?__sr_p0=$1" },
      { src: "^/feed/preview/([^/]+)/?$", dest: "/feed/preview/[id]?__sr_p0=$1" },
      { src: "^/headed/?$", headers: { "x-demo": "yes" }, continue: true },
      { src: "^/item/([^/]+)/?$", dest: "/item/[id]?__sr_p0=$1" },
      { src: "^/item/([^/]+)/edit/?$", dest: "/item/[id]/edit?__sr_p0=$1" },
      { src: "^/meta/([^/]+)/?$", dest: "/meta/[slug]?__sr_p0=$1" },
      { src: "^/missing/([^/]+)/?$", dest: "/missing/[slug]?__sr_p0=$1" },
      { src: "^/photo/([^/]+)/?$", dest: "/photo/[id]?__sr_p0=$1" },
      { src: "^/shared/p/([^/]+)/?$", dest: "/shared/p/[id]?__sr_p0=$1" },
      { src: "^/slow/([^/]+)/?$", dest: "/slow/[id]?__sr_p0=$1" },
      {
        src: "^/static-ok/?$",
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=31536000, stale-while-revalidate",
        },
        continue: true,
      },
    ]);
  });
  test("vercel.json keeps bunVersion for Bun functions", () => {
    expect(readJson(join(FIX, "vercel.json")).bunVersion).toBe("1.x");
  });
  test("Bun-runtime functions target nodejs22.x with Vercel's Bun launcher config", () => {
    expect(readJson(join(FN, "photo", "[id].func", ".vc-config.json"))).toEqual({
      runtime: "nodejs22.x",
      handler: "index.js",
      launcherType: "Nodejs",
      supportsResponseStreaming: true,
    });
  });
});

describe("static rendering", () => {
  test("home page is prerendered to static HTML", () => {
    expect(existsSync(join(STATIC, "index.html"))).toBe(true);
    expect(readStatic("index.html")).toContain("data-home");
  });
  test("<Image> routes through the Vercel optimizer with bounded width", () => {
    const html = readStatic("index.html");
    expect(html).toContain("/_vercel/image?url=");
    expect(html).not.toContain("/_swift-rust/image"); // dev-only endpoint must be gone
    expect(html).toMatch(/w=(640|750|828|1080|1200|1920|2048|3840)/);
  });
  test("metadata + OpenGraph are emitted", () => {
    const html = readStatic("index.html");
    expect(html).toContain("<title>Fixture</title>");
    expect(html).toContain('property="og:image"');
    expect(html).toContain('property="og:image:width"');
  });
  test("config.json enables the image optimizer", () => {
    const cfg = readJson(join(OUT, "config.json"));
    expect(cfg.images?.sizes).toContain(3840);
  });
  test("robots.txt is emitted into static output", () => {
    const txt = readStatic("robots.txt");
    expect(txt).toContain("User-agent: *");
    expect(txt).toContain("Allow: /");
    expect(txt).toContain("Disallow: /secret/");
  });
  test("sitemap.xml is emitted into static output", () => {
    const xml = readStatic("sitemap.xml");
    expect(xml).toContain("<urlset");
    expect(xml).toContain("<loc>https://example.com</loc>");
  });
  test("static page wraps template.tsx", () => {
    const html = readStatic("templated/index.html");
    expect(html).toContain('data-templated="true"');
    expect(html).toContain("Templated Content");
  });
  test("<Script> component renders into static output", () => {
    const html = readStatic("scriptdemo/index.html");
    expect(html).toContain('id="analytics"');
    expect(html).toContain('data-strategy="afterInteractive"');
    expect(html).toContain("analytics loaded");
  });
});

describe("fonts", () => {
  test("Google fonts are served from the site itself", () => {
    const html = readStatic("index.html");
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    const files = [...html.matchAll(/\/_swift-rust\/fonts\/google\/([\w-]+\.woff2)/g)].map(
      (m) => m[1],
    );
    for (const family of ["geist", "roboto"]) {
      expect(files.some((file) => file?.startsWith(`${family}-`))).toBe(true);
    }
    for (const file of files) {
      expect(existsSync(join(STATIC, "_swift-rust", "fonts", "google", file ?? ""))).toBe(true);
    }
  });
  test("local font classes and variables are injected from the layout", () => {
    const html = readStatic("index.html");
    expect(html).toContain("data-swift-rust-local-fonts");
    expect(html).toContain(".__swift_rust_font_example_sans");
    expect(html).toContain(".__swift_rust_font_example_sans_variable");
  });
});

describe("client runtime", () => {
  test("the navigator script is emitted and injected", () => {
    expect(existsSync(join(STATIC, "_swift-rust", "navigator.js"))).toBe(true);
    expect(readStatic("index.html")).toContain("/_swift-rust/navigator.js");
    const navigator = readStatic("_swift-rust/navigator.js");
    expect(navigator).toContain("data-sr-scroll-preserve");
    expect(navigator).toContain("data-swift-rust-google-font");
    expect(navigator).toContain("data-swift-rust-local-fonts");
  });
});

describe("function emission", () => {
  test("a 'use node' route emits a Node function with package.json", () => {
    const cfg = readJson(join(FN, "dash.func", ".vc-config.json"));
    expect(cfg.runtime).toBe("nodejs22.x");
    expect(cfg.launcherType).toBe("Nodejs");
    expect(existsSync(join(FN, "dash.func", "index.js"))).toBe(true);
    const pkg = readJson(join(FN, "dash.func", "package.json"));
    expect(pkg.type).toBe("module");
  });
  test("a [param] route emits one function + a config.json route with captured param query", () => {
    expect(existsSync(join(FN, "item", "[id].func", "index.js"))).toBe(true);
    const cfg = readJson(join(OUT, "config.json"));
    expect(cfg.routes.some((r: { dest?: string }) => r.dest === "/item/[id]?__sr_p0=$1")).toBe(
      true,
    );
    expect(cfg.routes.some((r: { src?: string }) => r.src === "^/item/([^/]+)/?$")).toBe(true);
  });
  test("optional catch-all [[...slug]] emits a function with optional segment regex and dest query", () => {
    expect(existsSync(join(FN, "docs", "[[...slug]].func", "index.js"))).toBe(true);
    const cfg = readJson(join(OUT, "config.json"));
    expect(
      cfg.routes.some((r: { dest?: string }) => r.dest === "/docs/[[...slug]]?__sr_p0=$1"),
    ).toBe(true);
    expect(cfg.routes.some((r: { src?: string }) => r.src === "^/docs(?:/(.*))?/?$")).toBe(true);
  });
  test("private folders starting with _ are not emitted as routes or functions", () => {
    expect(existsSync(join(STATIC, "_secret"))).toBe(false);
    expect(existsSync(join(FN, "_secret.func"))).toBe(false);
  });
  test("escaped %5F folders are emitted as _folder static assets", () => {
    expect(existsSync(join(STATIC, "_public", "index.html"))).toBe(true);
  });
  test("@slot dirs are not emitted as routes", () => {
    expect(existsSync(join(STATIC, "shop", "@panel"))).toBe(false);
  });
});

async function invoke(funcRel: string, path: string, init?: RequestInit) {
  const mod = await import(join(FN, funcRel, "index.js"));
  const handler = typeof mod.default === "function" ? mod.default : mod.default.fetch;
  const res: Response = await handler(new Request(`https://t.dev${path}`, init));
  return {
    status: res.status,
    location: res.headers.get("location"),
    html: res.status === 200 ? await res.text() : "",
  };
}

describe("function request pipeline", () => {
  test("guard (opt-in) redirects when access is denied", async () => {
    const r = await invoke("dash.func", "/dash");
    expect(r.status).toBe(307);
    expect(r.location).toContain("/login");
  });
  test("loader + state + seo run on a successful request", async () => {
    const r = await invoke("dash.func", "/dash?ok=1");
    expect(r.status).toBe(200);
    expect(r.html).toContain("ada"); // loaderData.user
    expect(r.html).toContain("__SR_STATE__"); // state.ts
    expect(r.html).toContain("<title>Dashboard</title>"); // seo.tsx overrides
  });
  test("[param] route extracts params from the URL and inlines .env.production + client islands", async () => {
    const r = await invoke("item/[id].func", "/item/widget-42");
    expect(r.html).toContain("widget-42");
    expect(r.html).toContain('data-api="https://prod.example.com"');
    expect(r.html).toContain('data-region="from-env-file"');
    expect(r.html).toContain("<!--sr:i {&quot;i&quot;:&quot;src/components/counter.tsx&quot;");
    expect(r.html).toMatch(
      /<!--sr:end \{"b":"[\w.-]+","p":\{"id":"widget-42"\}\}--><script type="module" src="\/_swift-rust\/client\/[\w.-]+\/boot\.js"><\/script>/,
    );
  });
  test("[param] route recovers param when Vercel rewrites pathname to /item/[id]?__sr_p0=...", async () => {
    const r = await invoke("item/[id].func", "/item/[id]?__sr_p0=rewritten-99");
    expect(r.html).toContain("rewritten-99");
  });
  test("Nodejs (req, res) launcher bridge works on emitted function", async () => {
    const mod = await import(join(FN, "item", "[id].func", "index.js"));
    expect(typeof mod.GET).toBe("function");
    let statusCode = 0;
    const headers: Record<string, string | string[]> = {};
    let bodyBytes = new Uint8Array();
    const req = {
      method: "GET",
      url: "/item/[id]?__sr_p0=node-bridge-7",
      headers: { host: "t.dev", "x-forwarded-proto": "https" },
    };
    const res = {
      set statusCode(c: number) {
        statusCode = c;
      },
      get statusCode() {
        return statusCode;
      },
      setHeader(k: string, v: string | string[]) {
        headers[k.toLowerCase()] = v;
      },
      end(chunk?: any) {
        if (chunk) bodyBytes = chunk;
      },
    };
    await mod.default(req, res);
    expect(statusCode).toBe(200);
    const html = new TextDecoder().decode(bodyBytes);
    expect(html).toContain("node-bridge-7");
  });
  test("'use client' route hydrates as an island from the build's client bundle", async () => {
    const r = await invoke("widget.func", "/widget");
    expect(r.html).toContain(
      "<!--sr:g widget|{}|page--><!--sr:i {&quot;i&quot;:&quot;src/app/widget/page.tsx&quot;,&quot;x&quot;:&quot;default&quot;",
    );
    const boot = r.html.match(/src="\/(_swift-rust\/client\/[\w.-]+\/boot\.js)"/)?.[1];
    if (!boot) throw new Error("boot script missing");
    const manifest = JSON.parse(
      readStatic(boot).match(/start\((\{[\s\S]*\})\);/)?.[1] ?? "{}",
    ).manifest;
    expect(Object.keys(manifest).sort()).toEqual(
      expect.arrayContaining([
        "src/app/shared/client/layout.tsx",
        "src/app/widget/page.tsx",
        "src/components/counter.tsx",
        "src/components/theme.tsx",
      ]),
    );
    for (const url of Object.values(manifest) as string[])
      expect(existsSync(join(STATIC, url))).toBe(true);
  });
  test("client bundles inline public env only", () => {
    const dir = join(STATIC, "_swift-rust", "client");
    const code = listFiles(dir)
      .filter((f) => f.endsWith(".js"))
      .map((f) => readFileSync(join(OUT, f), "utf8"))
      .join("\n");
    expect(code).not.toContain("from-env-file");
  });
  test("parallel @slot is composed into the layout", async () => {
    const r = await invoke("shop.func", "/shop");
    expect(r.html).toContain("PANEL");
  });
  test("optional catch-all function handles base route and nested segments across Vercel rewrites", async () => {
    const base = await invoke("docs/[[...slug]].func", "/docs");
    expect(base.status).toBe(200);
    expect(base.html).toMatch(/docs-slug:(?:<!-- -->)?ROOT_DOCS/);

    const nested = await invoke("docs/[[...slug]].func", "/docs/getting-started");
    expect(nested.status).toBe(200);
    expect(nested.html).toMatch(/docs-slug:(?:<!-- -->)?getting-started/);

    const rewritten = await invoke(
      "docs/[[...slug]].func",
      "/docs/[[...slug]]?__sr_p0=deep/nested/guide",
    );
    expect(rewritten.status).toBe(200);
    expect(rewritten.html).toMatch(/docs-slug:(?:<!-- -->)?deep\/nested\/guide/);
  });
});

describe("API routes, server actions and rpc/stream (Vercel endpoints function)", () => {
  const call = async (path: string, init?: RequestInit) => {
    const mod = await import(join(FN, "_swift-rust", "endpoints.func", "index.js"));
    const res: Response = await mod.default(new Request(`https://t.dev${path}`, init));
    return { status: res.status, body: await res.text() };
  };
  const rewritten = (path: string) => `/_swift-rust/endpoints?__sr_path=${path}`;
  const jsonPost = (body: unknown): RequestInit => ({
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

  test("endpoint routes are rewritten before the page functions", () => {
    const routes = readJson(join(OUT, "config.json")).routes.map((r: { src?: string }) => r.src);
    expect(routes.indexOf("^/api(/.*)?$")).toBeLessThan(routes.indexOf("^/item/([^/]+)/?$"));
  });
  test("[id] API route gets params and the original query", async () => {
    expect(await call(`${rewritten("/api/items/42")}&q=z`)).toEqual({
      status: 200,
      body: '{"id":"42","q":"z"}',
    });
  });
  test("POST JSON body reaches the handler", async () => {
    expect(await call(rewritten("/api/items"), jsonPost({ name: "v" }))).toEqual({
      status: 201,
      body: '{"created":"v","status":201}',
    });
  });
  test("unknown API path is a JSON 404", async () => {
    expect(await call(rewritten("/api/nope"))).toEqual({
      status: 404,
      body: '{"error":"Not found"}',
    });
  });
  test("rpc.ts and server actions run in the same function", async () => {
    expect(
      await call(rewritten("/calc"), jsonPost({ procedure: "add", input: { a: 1, b: 2 } })),
    ).toEqual({
      status: 200,
      body: '{"data":3}',
    });
    const action = await call(
      rewritten("/_swift-rust/action"),
      jsonPost({ actionId: "src/app/actions.ts#rpcMultiply", args: [2, 5] }),
    );
    expect(action).toEqual({ status: 200, body: '{"ok":true,"data":{"result":10}}' });
  });
  test("the Node (req, res) launcher bridge works", async () => {
    const mod = await import(join(FN, "_swift-rust", "endpoints.func", "index.js"));
    let statusCode = 0;
    let bodyBytes: Uint8Array = new Uint8Array();
    const res = {
      setHeader() {},
      set statusCode(c: number) {
        statusCode = c;
      },
      get statusCode() {
        return statusCode;
      },
      end(chunk?: Uint8Array) {
        if (chunk) bodyBytes = chunk;
      },
    };
    await mod.default(
      {
        method: "GET",
        url: rewritten("/api/files/a/b"),
        headers: { host: "t.dev", "x-forwarded-proto": "https" },
      },
      res,
    );
    expect(statusCode).toBe(200);
    expect(new TextDecoder().decode(bodyBytes)).toBe('{"path":["a","b"]}');
  });
});

describe("route context isolation (Vercel function)", () => {
  test("concurrent invocations keep their own loader data across Suspense", async () => {
    const mod = await import(join(FN, "ctx", "[id].func", "index.js"));
    await expectIsolatedRouteContext(async (path) => {
      const res: Response = await mod.default(new Request(`https://t.dev${path}`));
      return res.text();
    });
  });
});

type OutputRoute = {
  src?: string;
  dest?: string;
  handle?: string;
  headers?: Record<string, string>;
  continue?: boolean;
  status?: number;
};

// Serves the output the way config.json describes: static files, then functions.
async function serveOutput(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const extra = new Headers();
  let target = url;
  for (const route of readJson(join(OUT, "config.json")).routes as OutputRoute[]) {
    if (route.handle || route.status) break;
    const match = url.pathname.match(new RegExp(`^(?:${route.src})$`));
    if (!match) continue;
    for (const [name, value] of Object.entries(route.headers ?? {})) extra.set(name, value);
    if (route.continue || !route.dest) continue;
    target = new URL(
      route.dest.replace(/\$(\d)/g, (_, i) => match[Number(i)] ?? ""),
      url,
    );
    for (const [name, value] of url.searchParams) target.searchParams.append(name, value);
    break;
  }
  const path = decodeURIComponent(target.pathname).replace(/^\/|\/$/g, "");
  const file = [path, join(path, "index.html")]
    .map((p) => join(STATIC, p))
    .find((p) => existsSync(p) && statSync(p).isFile());
  let res: Response;
  if (file) res = new Response(readFileSync(file));
  else if (existsSync(join(FN, `${path}.func`))) {
    const mod = await import(join(FN, `${path}.func`, "index.js"));
    const handler = typeof mod.default === "function" ? mod.default : mod.default.fetch;
    const answer: Response = await handler(new Request(target.href, req));
    res = new Response(answer.body, answer);
  } else res = new Response(readFileSync(join(STATIC, "404.html")), { status: 404 });
  for (const [name, value] of extra) if (!res.headers.has(name)) res.headers.set(name, value);
  return res;
}

describe("pages behind Vercel's routing", () => {
  const server = Bun.serve({ port: 0, hostname: "127.0.0.1", idleTimeout: 30, fetch: serveOutput });
  afterAll(() => server.stop(true));
  for (const [name, run] of PAGE_CHECKS) {
    test(`page contract: ${name}`, () => run(`http://127.0.0.1:${server.port}`, false));
  }
});
