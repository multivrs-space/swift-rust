import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { headingsOf } from "./components/markdown";
import { PAGES } from "./navigation";

const CONTENT = join(import.meta.dir, "../content");
const fileFor = (href: string) => `${href.replace(/^\/docs\/?/, "") || "index"}.md`;
const sources = new Map(
  PAGES.map((page) => [page.href, readFileSync(join(CONTENT, fileFor(page.href)), "utf8")]),
);

describe("documentation content", () => {
  test("every file is in the navigation", () => {
    const files = readdirSync(CONTENT, { recursive: true })
      .map(String)
      .filter((file) => file.endsWith(".md"));
    expect(files.sort()).toEqual(PAGES.map((page) => fileFor(page.href)).sort());
  });

  test("links go to pages and headings that exist", () => {
    const broken: string[] = [];
    for (const [href, source] of sources) {
      for (const [, target = ""] of source
        .replace(/^ *```[\s\S]*?^ *```/gm, "")
        .matchAll(/\]\((\/docs[^)]*|#[^)]*)\)/g)) {
        const [path = "", heading] = target.split("#");
        const page = sources.get(path || href);
        const code = path.match(/^\/docs\/(SR\d+)$/)?.[1];
        const found = code
          ? existsSync(join(import.meta.dir, `../../errors/docs/${code}.md`))
          : page && (!heading || headingsOf(page).some((entry) => entry.id === heading));
        if (!found) broken.push(`${href} → ${target}`);
      }
    }
    expect(broken).toEqual([]);
  });

  test("code samples are valid and import things that exist", async () => {
    const parsers = { ts: new Bun.Transpiler({ loader: "ts" }), tsx: new Bun.Transpiler({ loader: "tsx" }) };
    const problems: string[] = [];
    for (const [href, source] of sources) {
      for (const [, indent = "", lang = "", code = ""] of source.matchAll(
        /^( *)```(tsx?)(?: [^\n]*)?\n([\s\S]*?)^ *```/gm,
      )) {
        const text = code.replaceAll(new RegExp(`^${indent}`, "gm"), "");
        const wrapped = /^\s*</.test(text) ? `<>${text}</>` : `async () => {};${text}`;
        try {
          parsers[lang as "ts" | "tsx"].scan(wrapped.includes("return new Response") && !/=>|function/.test(text) ? `() => {${text}}` : wrapped);
        } catch (error) {
          problems.push(`${href}: ${(error as Error).message}: ${text.slice(0, 60)}`);
        }
        for (const [, names = "", module = ""] of text.matchAll(
          /import (?:type )?\{([^}]*)\} from "(swift-rust[^"]*)"/g,
        )) {
          const types = existsSync(join(import.meta.dir, "../../packages/swift-rust/src"))
            ? await import(module)
            : {};
          for (const name of names.split(",").map((part) => part.trim()).filter(Boolean)) {
            if (/^type |^[A-Z].*(Context|Handler|Props|Request)$|^(Metadata|Viewport|MetadataRoute)$/.test(name)) continue;
            if (!(name in types)) problems.push(`${href}: ${module} has no ${name}`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
