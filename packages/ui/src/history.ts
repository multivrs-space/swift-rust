import { createHash } from "node:crypto";

/** For each file, the fingerprint of every text it has shipped with and the first version that had it. */
export type History = Record<string, Record<string, string>>;

export const HISTORY_FILE = "history.json";

const IMPORT = /^import\s(?:[^;"'(]*?\sfrom\s*)?["'][^"'\n]+["'];?[ \t]*$/gm;

const EXPORT_LIST = /^export\s*\{[^}]*\}/gm;

function plainNames(statement: string): string {
  return statement
    .replace(/\btype\s+(?=[\w${*])/g, "")
    .replace(/\{([^}]*)\}/, (_, names: string) => {
      const sorted = names.split(",").map((name) => name.trim().replace(/\s+/g, " "));
      return `{${sorted.filter(Boolean).sort().join()}}`;
    });
}

/** Drops the brackets a formatter adds or removes: around JSX, and around a whole result. */
function withoutOptionalBrackets(code: string): string {
  const open: number[] = [];
  const dropped = new Set<number>();
  for (let i = 0; i < code.length; i++) {
    if (code[i] === "(") open.push(i);
    if (code[i] !== ")") continue;
    const start = open.pop();
    if (start === undefined) continue;
    const jsx = code[start + 1] === "<";
    const whole =
      /(?:=>|return|[?:])$/.test(code.slice(Math.max(0, start - 6), start)) &&
      !/^(?:[*+\-%.[(&|?=<>!]|\/(?![*/]))/.test(code.slice(i + 1, i + 3));
    if (jsx || whole) dropped.add(start).add(i);
  }
  return code
    .split("")
    .filter((_, i) => !dropped.has(i))
    .join("");
}

/** A file's text without what a formatter decides: spacing, quotes, semicolons, optional brackets and import order. */
function unformatted(text: string): string {
  const imports: string[] = [];
  const body = text
    .replace(IMPORT, (statement) => {
      imports.push(plainNames(statement));
      return "";
    })
    .replace(EXPORT_LIST, plainNames);
  const plain = (code: string) =>
    code
      .replace(/\{\s*(["'])\s+\1\s*\}/g, "")
      .replace(/\s+/g, "")
      .replace(/['`]/g, '"')
      .replace(/;/g, "")
      .replace(/,(?=[)\]}>])/g, "")
      .replace(/([=:(<,])\|(?!\|)/g, "$1");
  return `${imports.map(plain).sort().join("\n")}\n${withoutOptionalBrackets(plain(body))}`;
}

/** The same for a file as it shipped and after a formatter has been over it. */
export function fingerprint(text: string): string {
  return createHash("sha256").update(unformatted(text)).digest("hex").slice(0, 16);
}
