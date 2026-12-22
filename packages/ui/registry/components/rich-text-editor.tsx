"use client";
import * as React from "react";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

const BLOCKS = new Set(["P", "H2", "H3", "UL", "OL", "LI", "BLOCKQUOTE", "PRE"]);
const INLINE = new Set(["STRONG", "EM", "U", "S", "CODE", "A", "BR"]);
const RENAMED: Record<string, string> = {
  B: "STRONG",
  I: "EM",
  DEL: "S",
  STRIKE: "S",
  H1: "H2",
  H4: "H3",
  H5: "H3",
  H6: "H3",
  DIV: "P",
};
const REMOVED = new Set(
  "SCRIPT STYLE TEMPLATE NOSCRIPT IFRAME OBJECT EMBED SVG MATH HEAD TITLE META LINK TEXTAREA SELECT BUTTON".split(
    " ",
  ),
);

function safeHref(href: string | null): string | null {
  const value = href?.trim() ?? "";
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  return /^[/#]/.test(value) ? value : null;
}

function copyInto(target: Node, source: Node, doc: Document) {
  for (const node of source.childNodes) {
    if (node.nodeType === 3) {
      target.appendChild(doc.createTextNode(node.textContent ?? ""));
      continue;
    }
    if (!(node.nodeType === 1)) continue;
    const element = node as HTMLElement;
    const original = element.tagName.toUpperCase();
    if (REMOVED.has(original)) continue;

    const tag = RENAMED[original] ?? original;
    const holdsBlocks = [...element.children].some((child) => {
      const name = child.tagName.toUpperCase();
      return BLOCKS.has(RENAMED[name] ?? name);
    });
    const inListItem = tag === "P" && target.nodeName.toUpperCase() === "LI";
    const notReallyBold = tag === "STRONG" && /^(normal|400)$/.test(element.style.fontWeight);
    const href = tag === "A" ? safeHref(element.getAttribute("href")) : null;
    const keep =
      (BLOCKS.has(tag) || INLINE.has(tag)) &&
      !(tag === "P" && (holdsBlocks || inListItem)) &&
      !notReallyBold &&
      !(tag === "A" && !href);

    if (!keep) {
      copyInto(target, element, doc);
      continue;
    }
    const copy = doc.createElement(tag);
    if (href) copy.setAttribute("href", href);
    copyInto(copy, element, doc);
    if (tag === "BR" || copy.hasChildNodes()) target.appendChild(copy);
  }
}

/**
 * Keeps only the formatting the editor offers, and drops everything else, including scripts and
 * styles. It needs a browser. Clean the HTML again on your server before you store it.
 */
export function cleanRichText(html: string): string {
  const source = new DOMParser().parseFromString(html, "text/html");
  const doc = document.implementation.createHTMLDocument("");
  copyInto(doc.body, source.body, doc);
  return doc.body.innerHTML;
}

/** Classes that give saved HTML the same look outside the editor. */
export const richTextClass = cn(
  "text-sm leading-relaxed text-foreground [&>*+*]:mt-3",
  "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:leading-snug [&_h3]:text-base [&_h3]:font-semibold",
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li+li]:mt-1",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground",
  "[&_a]:underline [&_a]:underline-offset-4",
  "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.875em]",
);

export type RichTextTool =
  | "heading"
  | "subheading"
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "bullets"
  | "numbers"
  | "quote"
  | "link"
  | "clear"
  | "undo"
  | "redo";

const TOOLS: Record<RichTextTool, { label: string; keys?: string; icon: string }> = {
  heading: { label: "Heading", icon: "M5 5v14M13 5v14M5 12h8M17 10l3-1.5V19" },
  subheading: {
    label: "Subheading",
    icon: "M4 6v12M11 6v12M4 12h7M15 11.5a2.5 2.5 0 1 1 4.4 1.6L15 18h5",
  },
  bold: {
    label: "Bold",
    keys: "B",
    icon: "M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z",
  },
  italic: { label: "Italic", keys: "I", icon: "M11 5h7M6 19h7M14.5 5l-5 14" },
  underline: { label: "Underline", keys: "U", icon: "M7 4v7a5 5 0 0 0 10 0V4M5 20h14" },
  strike: {
    label: "Strikethrough",
    icon: "M16.5 7.5A4 4 0 0 0 13 5h-2a3.5 3.5 0 0 0-2.5 6M4 12h16M7.5 16.5A4 4 0 0 0 11 19h2a3.5 3.5 0 0 0 3-5",
  },
  bullets: {
    label: "Bulleted list",
    icon: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  },
  numbers: {
    label: "Numbered list",
    icon: "M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 15a1.2 1.2 0 1 1 2.2.8L4 19h2.5",
  },
  quote: { label: "Quote", icon: "M5 5v14M10 8h9M10 12h9M10 16h6" },
  link: {
    label: "Link",
    keys: "K",
    icon: "M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  },
  clear: { label: "Clear formatting", icon: "M6 5h12M12 5l-2.5 14M15 15l5 5M20 15l-5 5" },
  undo: { label: "Undo", keys: "Z", icon: "M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6" },
  redo: { label: "Redo", icon: "M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6" },
};

const DEFAULT_TOOLS: RichTextTool[][] = [
  ["heading", "subheading"],
  ["bold", "italic", "underline", "strike", "link"],
  ["bullets", "numbers", "quote"],
  ["clear", "undo", "redo"],
];

const STATES = { bold: "bold", italic: "italic", underline: "underline", strike: "strikeThrough" };
const BLOCK_TAGS: Partial<Record<RichTextTool, string>> = {
  heading: "H2",
  subheading: "H3",
  quote: "BLOCKQUOTE",
};
const MARKDOWN: Record<string, RichTextTool> = {
  "#": "heading",
  "##": "subheading",
  "-": "bullets",
  "*": "bullets",
  "1.": "numbers",
  ">": "quote",
};

const run = (command: string, value?: string) => document.execCommand(command, false, value);

function closest(node: Node | null | undefined, selector: string, root: Element): Element | null {
  const element = node instanceof Element ? node : node?.parentElement;
  const found = element?.closest(selector) ?? null;
  return found && found !== root && root.contains(found) ? found : null;
}

/** Browsers put a new list inside the paragraph it came from, which isn't valid HTML. */
function liftLists(root: Element) {
  const wrapped = root.querySelectorAll("p:has(> ul), p:has(> ol)");
  const selection = document.getSelection();
  if (!wrapped.length || !selection?.anchorNode || !selection.focusNode) return;
  const { anchorNode, anchorOffset, focusNode, focusOffset } = selection;
  for (const paragraph of wrapped) paragraph.replaceWith(...paragraph.childNodes);
  if (root.contains(anchorNode) && root.contains(focusNode)) {
    selection.setBaseAndExtent(anchorNode, anchorOffset, focusNode, focusOffset);
  }
}

export interface RichTextEditorProps {
  /** The id of the writing area. */
  id?: string;
  /** The content as HTML. Leave out to let the component keep track. */
  value?: string;
  /** The HTML to start with. */
  defaultValue?: string;
  /** Called on every change, with the HTML and with the words alone. */
  onValueChange?: (html: string, text: string) => void;
  /** Sends the HTML with the form around it, under this name. */
  name?: string;
  placeholder?: string;
  /** The buttons to show, in groups. */
  tools?: RichTextTool[][];
  /** The most characters to accept. Shows how many are left, and marks the field when it is over. */
  limit?: number;
  disabled?: boolean;
  design?: Design;
  className?: string;
  /** Classes for the writing area, such as a different height. */
  contentClassName?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

/** A text field with formatting. */
export function RichTextEditor({
  id,
  value,
  defaultValue = "",
  onValueChange,
  name,
  placeholder,
  tools = DEFAULT_TOOLS,
  limit,
  disabled = false,
  design,
  className,
  contentClassName,
  ...aria
}: RichTextEditorProps) {
  const editor = React.useRef<HTMLDivElement>(null);
  const toolbar = React.useRef<HTMLDivElement>(null);
  const linkField = React.useRef<HTMLInputElement>(null);
  const savedRange = React.useRef<Range | null>(null);
  const current = React.useRef<string | null>(null);
  const [html, setHtml] = React.useState("");
  const [length, setLength] = React.useState(0);
  const [empty, setEmpty] = React.useState(!(value ?? defaultValue));
  const [active, setActive] = React.useState<ReadonlySet<RichTextTool>>(new Set());
  const [linking, setLinking] = React.useState<string | null>(null);
  const linkId = React.useId();

  const measure = React.useCallback((root: HTMLElement) => {
    // biome-ignore lint/performance/useDomNodeTextContent: keeps the line breaks between blocks
    const text = root.innerText.replace(/\n+$/, "");
    setLength(text.replace(/\n/g, "").length);
    setEmpty(!text.trim() && !root.querySelector("li, blockquote, h2, h3"));
    return text;
  }, []);

  React.useEffect(() => {
    const root = editor.current;
    const next = value ?? (current.current === null ? defaultValue : null);
    if (!root || next === null || next === current.current) return;
    root.innerHTML = cleanRichText(next);
    current.current = next;
    setHtml(root.innerHTML);
    measure(root);
  }, [value, defaultValue, measure]);

  const refresh = React.useCallback(() => {
    const root = editor.current;
    const selection = document.getSelection();
    if (!root || !selection?.anchorNode || !root.contains(selection.anchorNode)) return;
    const on = new Set<RichTextTool>();
    for (const [tool, command] of Object.entries(STATES)) {
      if (document.queryCommandState(command)) on.add(tool as RichTextTool);
    }
    for (const [tool, tag] of Object.entries(BLOCK_TAGS)) {
      if (closest(selection.anchorNode, tag, root)) on.add(tool as RichTextTool);
    }
    const list = closest(selection.anchorNode, "ul, ol", root)?.tagName;
    if (list) on.add(list === "UL" ? "bullets" : "numbers");
    if (closest(selection.anchorNode, "a", root)) {
      on.add("link");
      if (!closest(selection.anchorNode, "u", root)) on.delete("underline");
    }
    setActive((before) =>
      before.size === on.size && [...on].every((tool) => before.has(tool)) ? before : on,
    );
  }, []);

  React.useEffect(() => {
    run("defaultParagraphSeparator", "p");
    document.addEventListener("selectionchange", refresh);
    return () => document.removeEventListener("selectionchange", refresh);
  }, [refresh]);

  const changed = () => {
    const root = editor.current;
    if (!root) return;
    const text = measure(root);
    const next = text.trim() ? cleanRichText(root.innerHTML) : "";
    current.current = next;
    setHtml(next);
    onValueChange?.(next, text);
    refresh();
  };

  const openLink = () => {
    const root = editor.current;
    const selection = document.getSelection();
    if (!root || !selection?.rangeCount || !root.contains(selection.anchorNode)) {
      root?.focus();
      return;
    }
    const link = closest(selection.anchorNode, "a", root);
    if (link) selection.selectAllChildren(link);
    savedRange.current = selection.getRangeAt(0).cloneRange();
    setLinking(link?.getAttribute("href") ?? "");
    requestAnimationFrame(() => linkField.current?.select());
  };

  const closeLink = (href?: string | null) => {
    setLinking(null);
    editor.current?.focus();
    const selection = document.getSelection();
    if (savedRange.current && selection) {
      selection.removeAllRanges();
      selection.addRange(savedRange.current);
    }
    if (href === undefined) return;
    if (href === null) run("unlink");
    else if (selection?.isCollapsed) {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = href.replace(/^(https?:\/\/|mailto:|tel:)/, "");
      run("insertHTML", link.outerHTML);
    } else run("createLink", href);
    changed();
  };

  const applyLink = () => {
    const typed = linking?.trim() ?? "";
    if (!typed) return closeLink(null);
    const address = /^[^\s@/]+@[^\s@/]+$/.test(typed) ? `mailto:${typed}` : `https://${typed}`;
    closeLink(safeHref(typed) ?? address);
  };

  const use = (tool: RichTextTool) => {
    if (disabled) return;
    if (tool === "link") return openLink();
    editor.current?.focus();
    run("styleWithCSS", "false");
    const block = BLOCK_TAGS[tool];
    const root = editor.current;
    if (block && root) {
      const on = closest(document.getSelection()?.anchorNode, block, root);
      run("formatBlock", on ? "<p>" : `<${block.toLowerCase()}>`);
    } else if (tool === "bullets") run("insertUnorderedList");
    else if (tool === "numbers") run("insertOrderedList");
    else if (tool === "clear") {
      run("removeFormat");
      run("unlink");
      run("formatBlock", "<p>");
    } else run(tool === "strike" ? "strikeThrough" : tool);
    if (root) liftLists(root);
    changed();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const root = editor.current;
    const selection = document.getSelection();
    if (!root || !selection?.anchorNode) return;
    if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === "k") {
      event.preventDefault();
      event.stopPropagation();
      openLink();
      return;
    }
    if (event.key !== "Enter" || event.shiftKey) return;
    const quote = closest(selection.anchorNode, "blockquote", root);
    if (quote && !(closest(selection.anchorNode, "p", root) ?? quote).textContent?.trim()) {
      event.preventDefault();
      run("formatBlock", "<p>");
      changed();
    }
  };

  const onInput = (event: React.InputEvent<HTMLDivElement>) => {
    const root = editor.current;
    const selection = document.getSelection();
    const line = selection?.anchorNode;
    if (root && selection && line?.nodeType === 3 && event.nativeEvent.data === " ") {
      const typed = line.textContent?.slice(0, selection.anchorOffset).replace(/\s$/, "") ?? "";
      const tool = MARKDOWN[typed];
      const plain = !line.previousSibling && !closest(line, "li, h2, h3, blockquote, pre", root);
      if (tool && plain && tools.flat().includes(tool)) {
        const range = document.createRange();
        range.setStart(line, 0);
        range.setEnd(line, selection.anchorOffset);
        selection.removeAllRanges();
        selection.addRange(range);
        run("delete");
        use(tool);
        return;
      }
    }
    if (root?.textContent === "" && event.nativeEvent.inputType?.startsWith("delete")) {
      run("formatBlock", "<p>");
    }
    changed();
  };

  const onPaste = (event: React.ClipboardEvent) => {
    const pasted = event.clipboardData.getData("text/html");
    if (!pasted) return;
    event.preventDefault();
    run("insertHTML", cleanRichText(pasted));
  };

  const moveInToolbar = (event: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const buttons = [...(toolbar.current?.querySelectorAll("button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const rtl = toolbar.current && getComputedStyle(toolbar.current).direction === "rtl" ? -1 : 1;
    const to = step
      ? at + step * rtl
      : event.key === "Home"
        ? 0
        : event.key === "End"
          ? -1
          : undefined;
    if (to === undefined) return;
    event.preventDefault();
    buttons.at(to % buttons.length)?.focus();
  };

  const over = limit !== undefined && length > limit;
  const first = tools.flat()[0];

  return (
    <div
      data-disabled={disabled || undefined}
      className={cn(
        "ui-field w-full overflow-hidden rounded-lg border border-input bg-background text-foreground transition-[color,box-shadow]",
        "focus-within:ring-2 focus-within:ring-ring/50",
        over && "border-destructive focus-within:ring-destructive/40",
        disabled && "cursor-not-allowed opacity-50",
        designClass(design),
        className,
      )}
    >
      <div
        ref={toolbar}
        role="toolbar"
        aria-label="Formatting"
        aria-controls={id}
        onKeyDown={moveInToolbar}
        className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-b border-input p-1.5"
      >
        {tools.map((group) => (
          <div key={group.join()} className="flex gap-0.5">
            {group.map((tool) => {
              const { label, keys, icon } = TOOLS[tool];
              const toggles = !["clear", "undo", "redo"].includes(tool);
              return (
                <button
                  key={tool}
                  type="button"
                  disabled={disabled}
                  tabIndex={tool === first ? 0 : -1}
                  aria-label={label}
                  aria-pressed={toggles ? active.has(tool) : undefined}
                  aria-keyshortcuts={keys && `Meta+${keys} Control+${keys}`}
                  title={label}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => use(tool)}
                  className={cn(
                    "grid size-8 place-items-center rounded-md text-foreground/75 transition-colors",
                    "hover:bg-muted hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
                    "aria-pressed:bg-secondary aria-pressed:text-secondary-foreground disabled:pointer-events-none",
                  )}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d={icon} />
                  </svg>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {linking !== null && (
        <div className="flex items-center gap-2 border-b border-input px-3 py-1.5 text-sm">
          <label htmlFor={linkId} className="text-muted-foreground">
            Link to
          </label>
          <input
            ref={linkField}
            id={linkId}
            value={linking}
            inputMode="url"
            placeholder="example.com"
            onChange={(event) => setLinking(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") applyLink();
              else if (event.key === "Escape") closeLink();
              else return;
              event.preventDefault();
              event.stopPropagation();
            }}
            className="h-8 min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={applyLink}
            className="rounded-md px-2 py-1 font-medium hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {linking.trim() ? "Add link" : "Remove link"}
          </button>
        </div>
      )}

      <div className="relative">
        {empty && placeholder && (
          <p
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 px-3.5 py-3 text-sm leading-relaxed text-muted-foreground"
          >
            {placeholder}
          </p>
        )}
        {/* biome-ignore lint/a11y/useSemanticElements: a textarea can't hold formatted text */}
        <div
          ref={editor}
          id={id}
          role="textbox"
          aria-multiline
          aria-disabled={disabled || undefined}
          aria-invalid={over || undefined}
          aria-placeholder={placeholder}
          tabIndex={disabled ? -1 : 0}
          contentEditable={!disabled}
          suppressContentEditableWarning
          onInput={onInput}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          className={cn(
            richTextClass,
            "min-h-32 px-3.5 py-3 outline-hidden [overflow-wrap:anywhere]",
            contentClassName,
          )}
          {...aria}
        />
      </div>

      {limit !== undefined && (
        <p
          aria-live={over ? "polite" : "off"}
          className={cn(
            "px-3.5 pb-2.5 text-xs tabular-nums text-muted-foreground",
            over && "text-destructive",
          )}
        >
          {over ? `${length - limit} characters too many` : `${limit - length} characters left`}
        </p>
      )}
      {name && <input type="hidden" name={name} value={html} disabled={disabled} />}
    </div>
  );
}
