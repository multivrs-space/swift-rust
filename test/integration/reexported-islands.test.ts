import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { chromium, webkit } from "@playwright/test";
import type { Subprocess } from "bun";
import {
  clientReexports,
  islandBoundaryPlugin,
} from "../../packages/swift-rust/bin/client-graph.mjs";

const BIN = join(import.meta.dir, "..", "..", "packages", "swift-rust", "bin");
const FIXTURE_MODULES = join(import.meta.dir, "..", "fixtures", "app", "node_modules");
const CORE = "node_modules/kit/node_modules/kit-core/index.js";
const PROVIDER = [CORE, "ThemeProvider"];
const BADGE = ["src/components/badge.tsx", "Badge"];

const pkg = (name: string) =>
  JSON.stringify({ name, type: "module", sideEffects: false, exports: "./index.js" });

const FILES: Record<string, string> = {
  "package.json": '{"name":"reexported-islands","type":"module","private":true}',
  "node_modules/kit/package.json": pkg("kit"),
  "node_modules/kit/index.js": `import { serverSecret } from "./server.js";
export * from "./nested.js";
export * from "./index.js";
export { serverSecret };
`,
  "node_modules/kit/nested.js": `import { ThemeProvider } from "kit-core";
export * from "./index.js";
export { useTheme } from "kit-core";
export { ThemeProvider as KitProvider };
`,
  "node_modules/kit/server.js": 'export function serverSecret() { return "server-only-value"; }\n',
  "node_modules/kit/node_modules/kit-core/package.json": pkg("kit-core"),
  [CORE]: `"use client";
import { createContext, createElement, useContext, useState } from "react";
const Theme = createContext({ mode: "outside-the-provider" });
export function ThemeProvider({ children }) {
  const [mode, setMode] = useState("dark");
  return createElement(Theme.Provider, { value: { mode, setMode } }, children);
}
export const useTheme = () => useContext(Theme);
`,
  "node_modules/plain/package.json": pkg("plain"),
  "node_modules/plain/index.js": 'export * from "./greet.js";\n',
  "node_modules/plain/greet.js": 'export const greet = () => "hello from plain";\n',
  "src/components/badge.tsx": `"use client";
import { useTheme } from "kit";
export function Badge() {
  const { mode, setMode } = useTheme();
  return <button id="badge" onClick={() => setMode("light")}>{mode}</button>;
}
`,
  "src/components/index.ts": 'export { Badge as LocalBadge } from "./badge";\n',
  "src/app/layout.tsx": `import { KitProvider } from "kit";
import { LocalBadge } from "../components";
export default function Layout({ children }) {
  return <html lang="en"><body><KitProvider><LocalBadge />{children}</KitProvider></body></html>;
}
`,
  "src/app/page.tsx": `import { serverSecret } from "kit";
import { greet } from "plain";
export default function Page() { return <p>{serverSecret()} {greet()}</p>; }
`,
  "src/app/live/page.tsx": `import { serverSecret } from "kit";
export const dynamic = "force-dynamic";
export default function Page() { return <p>{serverSecret()}</p>; }
`,
};

let app = "";
const running: Subprocess[] = [];
const servers: Record<string, string> = {};

async function start(name: string, script: string, args: string[], cwd: string) {
  const port = 20000 + Math.floor(Math.random() * 20000);
  running.push(
    Bun.spawn([process.execPath, script, ...args.map((a) => (a === "PORT" ? String(port) : a))], {
      cwd,
      env: { ...process.env, PORT: String(port) },
      stdout: "ignore",
      stderr: "ignore",
    }),
  );
  servers[name] = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 25_000;
  while (Date.now() < deadline) {
    try {
      await fetch(servers[name]);
      return;
    } catch {
      await Bun.sleep(100);
    }
  }
  throw new Error(`${name} did not start`);
}

async function build() {
  const env = { ...process.env };
  delete env.VERCEL;
  const child = Bun.spawn([process.execPath, join(BIN, "build.mjs")], {
    cwd: app,
    env,
    stdout: "pipe",
    stderr: "pipe",
  });
  const [out, err] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
  ]);
  if ((await child.exited) !== 0) throw new Error(`build failed:\n${out}\n${err}`);
}

const page = async (server: string, path: string) =>
  (await fetch((servers[server] ?? "") + path)).text();

const islands = (html: string) =>
  [...html.matchAll(/<!--sr:i (\{.*?\})-->/g)].map((m) => {
    const { i, x } = JSON.parse((m[1] ?? "").replaceAll("&quot;", '"'));
    return [i, x];
  });

const browserType = process.env.CI
  ? undefined
  : [chromium, webkit].find((type) => existsSync(type.executablePath()));

beforeAll(async () => {
  app = realpathSync(mkdtempSync(join(tmpdir(), "sr-reexport-")));
  for (const [file, contents] of Object.entries(FILES)) {
    mkdirSync(dirname(join(app, file)), { recursive: true });
    writeFileSync(join(app, file), contents);
  }
  for (const name of ["react", "react-dom", "swift-rust"]) {
    symlinkSync(
      realpathSync(join(FIXTURE_MODULES, name)),
      join(app, "node_modules", name),
      "junction",
    );
  }
  await build();
  await Promise.all([
    start("dev", join(BIN, "dev-server.mjs"), ["--port", "PORT", "--hostname", "127.0.0.1"], app),
    start("build", "server.mjs", [], join(app, "dist")),
  ]);
}, 90_000);

afterAll(async () => {
  for (const child of running) child.kill();
  await Promise.all(running.map((child) => child.exited));
  if (app) rmSync(app, { recursive: true, force: true });
});

for (const server of ["dev", "build"]) {
  describe(`client components re-exported by a package (${server})`, () => {
    for (const path of ["/", "/live"]) {
      test(`${path} has the provider's island around its child`, async () => {
        for (const _ of ["first request", "second request"]) {
          const html = await page(server, path);
          expect(islands(html)).toEqual([PROVIDER, BADGE]);
          expect(html).toMatch(/<button id="badge">dark<\/button>/);
          expect(html).toContain("server-only-value");
        }
      });
    }

    test("islands share one copy of the package, without its server code", async () => {
      const boot = (await page(server, "/")).match(/src="([^"]+)boot\.js"/)?.[1] ?? "";
      const seen = new Map<string, string>();
      const visit = async (path: string) => {
        if (seen.has(path)) return;
        seen.set(path, "");
        const code = await page(server, path);
        seen.set(path, code);
        const next = [
          ...code.matchAll(/["'](\/_swift-rust\/client\/[^"'\s]+\.js|\.\/[^"'\s]+\.js)["']/g),
        ];
        for (const m of next) await visit(new URL(m[1] ?? "", `http://x${path}`).pathname);
      };
      await visit(`${boot}boot.js`);
      const code = [...seen.values()];
      expect(code.filter((c) => c.includes("outside-the-provider"))).toHaveLength(1);
      expect(code.some((c) => c.includes("server-only-value"))).toBe(false);
    });

    test.skipIf(!browserType)(
      "the child reads the provider's context in a browser",
      async () => {
        const browser = await (browserType ?? chromium).launch();
        try {
          const tab = await browser.newPage();
          tab.setDefaultTimeout(8000);
          const errors: string[] = [];
          tab.on("pageerror", (error) => errors.push(error.message));
          for (const path of ["/", "/live"]) {
            await tab.goto((servers[server] ?? "") + path);
            await tab.waitForFunction(
              "window.__SR_RUNTIME__ && document.readyState === 'complete'",
            );
            await tab.click("#badge");
            await tab.waitForFunction("document.querySelector('#badge').textContent === 'light'");
          }
          expect(errors).toEqual([]);
        } finally {
          await browser.close();
        }
      },
      60_000,
    );
  });
}

describe("finding re-exported client components", () => {
  const inTemp = async (files: Record<string, string>, run: (dir: string) => unknown) => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "sr-origins-")));
    try {
      for (const [file, contents] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, file)), { recursive: true });
        writeFileSync(join(dir, file), contents);
      }
      await run(dir);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  const origins = (dir: string, file: string) =>
    Object.fromEntries(
      [...clientReexports(join(dir, file), dir)].map(([name, o]) => [
        name,
        [o.abs.slice(dir.length + 1), o.name],
      ]),
    );

  test("follows every form, minified or not, and ignores comments and types", () =>
    inTemp(
      {
        "a.js": '"use client";export const A=1,B=2;export default function D(){}',
        "min.js":
          'import{A as x}from"./a.js";import d,*as n from"./a.js";var u=`https://x`,r=/\'\\/\\//;export{x as X,d as default,n as All,u}',
        "index.ts": `// export { B as Commented } from "./a.js";
/* export * from "./a.js"; */
export type { B as Typed } from "./a.js";
export { default as D, B as C } from "./a.js";
export { X, All, u } from "./min.js";
export const A = "own";
export * from "./star.js";`,
        "star.js": 'export * from "./a.js"; export * from "./index";',
      },
      (dir) => {
        expect(origins(dir, "index.ts")).toEqual({
          D: ["a.js", "default"],
          C: ["a.js", "B"],
          X: ["a.js", "A"],
          All: ["a.js", "*"],
          B: ["a.js", "B"],
        });
        expect(origins(dir, "min.js").default).toEqual(["a.js", "default"]);
      },
    ));

  test("sees an edited local file", () =>
    inTemp(
      { "a.js": '"use client"; export const A = 1;', "index.js": "export const A = 0;" },
      (dir) => {
        expect(origins(dir, "index.js")).toEqual({});
        writeFileSync(join(dir, "index.js"), 'export { A } from "./a.js";');
        utimesSync(join(dir, "index.js"), new Date(), new Date(Date.now() + 5000));
        expect(origins(dir, "index.js")).toEqual({ A: ["a.js", "A"] });
      },
    ));

  test("a package without client components is imported as it was", () =>
    inTemp(
      {
        "node_modules/plain/package.json": pkg("plain"),
        "node_modules/plain/index.js": 'export * from "./greet.js";',
        "node_modules/plain/greet.js": "export const greet = 1;",
        "page.js": 'import { greet } from "plain"; console.log(greet);',
      },
      async (dir) => {
        const found: string[] = [];
        const result = await Bun.build({
          entrypoints: [join(dir, "page.js")],
          plugins: [
            islandBoundaryPlugin({
              cwd: dir,
              onIsland: (abs: string) => found.push(abs),
              externalizeBare: true,
            }),
            {
              name: "external",
              setup: (b) =>
                b.onResolve({ filter: /^plain$/ }, ({ path }) => ({ path, external: true })),
            },
          ],
        });
        expect(await result.outputs[0]?.text()).toMatch(
          /import\s*\{\s*greet\s*\}\s*from\s*"plain"/,
        );
        expect(found).toEqual([]);
      },
    ));
});
