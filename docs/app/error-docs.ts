import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cwd } from "node:process";

const ROOT = join(cwd(), "..", "errors", "docs");

export interface ErrorDoc {
  code: string;
  title: string;
  category: string;
  body: string;
}

export function listErrorCodes(): string[] {
  if (!existsSync(ROOT)) return [];
  return readdirSync(ROOT)
    .filter((file) => /^SR\d+\.md$/.test(file))
    .map((file) => file.slice(0, -3))
    .sort();
}

export function readErrorDoc(code: string): ErrorDoc | null {
  const path = join(ROOT, `${code}.md`);
  if (!/^SR\d+$/.test(code) || !existsSync(path)) return null;
  const source = readFileSync(path, "utf8").replace(/\r\n/g, "\n");
  const [, frontmatter = "", body = source] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  const field = (name: string) =>
    frontmatter
      .match(new RegExp(`^${name}:\\s*(.*)$`, "m"))?.[1]
      ?.replace(/^"(.*)"$/, "$1")
      .replaceAll('\\"', '"') ?? "";
  return {
    code,
    title: field("title") || code,
    category: field("category") || "other",
    body: body.replace(/\]\((SR\d+)\.md\)/g, "](/docs/$1)"),
  };
}
