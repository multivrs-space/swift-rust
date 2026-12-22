import type { Design } from "@/components/ui/design";

const TAKES_DESIGN =
  /^(Button|LinkButton|Input|Textarea|Card|Alert|Accordion|Avatar|Navbar|RichTextEditor)$/;
const HAS_NO_ELEMENT =
  /^(|Dialog|AlertDialog|Drawer|Sheet|Popover|DropdownMenu|ContextMenu|HoverCard|Tooltip|TooltipProvider|ToastProvider|DirectionProvider|SidebarProvider)$/;

export interface DesignedCode {
  code: string;
  /** The lines that changed, counted from 1. */
  lines: number[];
}

/** Rewrites an example so that what it shows is in `design`, the way someone would write it. */
export function withDesign(code: string, design: Design): DesignedCode {
  const start = code.search(/export (?:default )?function/);
  const root = [...code.slice(start).matchAll(/^ {2}return (?:\(\n( {4}))?<(\w*)/gm)].at(-1);
  if (design === "flat" || start < 0 || !root) return { code, lines: [] };

  const indent = root[1];
  const tag = root[2] ?? "";
  const open = start + root.index + root[0].length - tag.length - 1;
  const lineAt = (at: number) => code.slice(0, at).split("\n").length;

  if (HAS_NO_ELEMENT.test(tag)) {
    const end = code.lastIndexOf(indent ? "\n  );" : ";\n}");
    const body = code.slice(open, end).replace(/^/gm, "  ").replace(/^ +$/gm, "");
    const inner = indent ? body.slice(2) : `  ${body.trimStart()}`;
    const wrapped = `<div className="design-${design}">\n      ${inner.trimStart()}\n    </div>`;
    const next = indent
      ? `${code.slice(0, open)}${wrapped}${code.slice(end)}`
      : `${code.slice(0, open)}(\n    ${wrapped}\n  )${code.slice(end)}`;
    const first = lineAt(open) + (indent ? 0 : 1);
    return { code: next, lines: [first, first + wrapped.split("\n").length - 1] };
  }

  const nameEnd = open + 1 + tag.length;
  const newLine = code[nameEnd] === "\n";
  if (TAKES_DESIGN.test(tag)) {
    const prop = `${newLine ? "\n      " : " "}design="${design}"`;
    return {
      code: code.slice(0, nameEnd) + prop + code.slice(nameEnd),
      lines: [lineAt(open) + (newLine ? 1 : 0)],
    };
  }

  const closing = newLine
    ? code.slice(nameEnd).search(/\n {4}\/?>/)
    : code.slice(nameEnd).search(/>/);
  const attributes = code.slice(nameEnd, nameEnd + closing);
  const className = attributes.search(/(?<=^|\s)className="/);
  const at = className < 0 ? nameEnd : nameEnd + className + 'className="'.length;
  const added =
    className < 0
      ? `${newLine ? "\n      " : " "}className="design-${design}"`
      : `design-${design} `;
  return {
    code: code.slice(0, at) + added + code.slice(at),
    lines: [lineAt(at) + (className < 0 && newLine ? 1 : 0)],
  };
}
