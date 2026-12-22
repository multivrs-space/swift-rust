export interface ExampleSource {
  /** The exported component's name. */
  name: string;
  id: string;
  title: string;
  description: string;
  code: string;
}

const EXPORT = /^(?:\/\*\*([\s\S]*?)\*\/\n)?export function (\w+)/;
const IMPORT = /^import (?:(\w+)|\{([^}]*)\}|(\w+), \{([^}]*)\}) from "([^"]+)";$/gm;

/** Splits at blank lines between top-level statements, but not inside a template string. */
function topLevelBlocks(source: string): string[] {
  const blocks: string[] = [];
  let open = "";
  for (const part of source.trim().split(/\n\n(?=\S)/)) {
    open = open ? `${open}\n\n${part}` : part;
    const code = open.replace(/^\/\*\*[\s\S]*?\*\/$/gm, "");
    if ((code.match(/`/g)?.length ?? 0) % 2) continue;
    blocks.push(open);
    open = "";
  }
  return blocks;
}

const uses = (code: string, name: string) => new RegExp(`(?<![\\w.])${name}\\b`).test(code);

function importsFor(source: string, code: string): string {
  const lines: string[] = [];
  for (const [, whole, named = "", first, rest, from] of source.matchAll(IMPORT)) {
    const main = whole ?? first;
    const parts = (named || rest || "")
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part && uses(code, part.replace(/^type /, "")));
    const head = main && uses(code, main) ? main : "";
    if (!head && parts.length === 0) continue;
    const line = `import ${[head, parts.length ? `{ ${parts.join(", ")} }` : ""].filter(Boolean).join(", ")} from "${from}";`;
    lines.push(
      line.length <= 100
        ? line
        : `import {\n${parts.map((p) => `  ${p},`).join("\n")}\n} from "${from}";`,
    );
  }
  return lines.join("\n");
}

/**
 * Splits a file of examples into one source per exported component, each with only the imports and
 * helpers it uses. The comment above a component is its "Title: explanation".
 */
export function splitExamples(source: string): ExampleSource[] {
  const blocks = topLevelBlocks(source);
  const helpers = blocks.flatMap((block) => {
    const name = block.match(/^(?:const|function|type|interface) (\w+)/)?.[1];
    return name ? [{ name, block }] : [];
  });
  const imports = blocks.filter((block) => block.startsWith("import ")).join("\n");
  const directive = source.startsWith('"use client"') ? '"use client";\n\n' : "";

  return blocks.flatMap((block) => {
    const [, comment = "", name] = block.match(EXPORT) ?? [];
    if (!name) return [];
    const words = comment.replace(/\n \*/g, "\n").replace(/\s+/g, " ").trim();
    const at = words.indexOf(": ");
    const body = block.replace(/^\/\*\*[\s\S]*?\*\/\n/, "");

    const needed = new Set<string>();
    const collect = (code: string) => {
      for (const helper of helpers) {
        if (needed.has(helper.block) || !uses(code, helper.name)) continue;
        needed.add(helper.block);
        collect(helper.block);
      }
    };
    collect(body);
    const code = [...helpers.map((h) => h.block).filter((b) => needed.has(b)), body].join("\n\n");
    const title = words.slice(0, at);
    return [
      {
        name,
        id: title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        title,
        description: words.slice(at + 2),
        code: `${directive}${importsFor(imports, code)}\n\n${code}\n`,
      },
    ];
  });
}
