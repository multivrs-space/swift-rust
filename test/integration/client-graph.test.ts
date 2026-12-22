import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  islandBoundaryPlugin,
  repairChunkSpecifiers,
} from "../../packages/swift-rust/bin/client-graph.mjs";

const BASE = "/_swift-rust/client/abc/";
const graph = (entries: Record<string, string>) =>
  new Map(
    Object.entries(entries).map(([rel, contents]) => [rel, { contents, type: "text/javascript" }]),
  );

test("rewrites chunk specifiers that Bun 1.3 emits relative to the importing file", () => {
  const files = graph({
    "app/components/nav.js": `import{a}from"${BASE}../../_chunks/x.js";import("${BASE}../../_chunks/y.js")`,
    "_chunks/x.js": `import"${BASE}./y.js"`,
    "_chunks/y.js": "export const y=1",
  });
  repairChunkSpecifiers(files, BASE);
  expect(files.get("app/components/nav.js")?.contents).toBe(
    `import{a}from"${BASE}_chunks/x.js";import("${BASE}_chunks/y.js")`,
  );
  expect(files.get("_chunks/x.js")?.contents).toBe(`import"${BASE}_chunks/y.js"`);
});

test("leaves correct specifiers and unknown paths alone", () => {
  const source = `import"${BASE}_chunks/x.js";const a="${BASE}../nope.js"`;
  const files = graph({ "app/page.js": source, "_chunks/x.js": "" });
  repairChunkSpecifiers(files, BASE);
  expect(files.get("app/page.js")?.contents).toBe(source);
});

test("a stylesheet can point at a file in the public folder", async () => {
  const cwd = mkdtempSync(join(tmpdir(), "sr-css-url-"));
  try {
    writeFileSync(join(cwd, "layout.js"), 'import "./globals.css";');
    writeFileSync(join(cwd, "globals.css"), 'body { background: url("/images/photo.jpg"); }');
    const result = await Bun.build({
      entrypoints: [join(cwd, "layout.js")],
      target: "bun",
      plugins: [islandBoundaryPlugin({ cwd, onIsland: () => {} })],
    });
    expect(result.success).toBe(true);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
