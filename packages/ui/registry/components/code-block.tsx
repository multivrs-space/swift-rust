"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  /** Lines to point out, counted from 1. */
  highlight?: number[];
  /** Shown above the code, such as a row of tabs. Replaces the file name. */
  header?: React.ReactNode;
  className?: string;
}

const TOKEN =
  /(\/\/.*|\/\*.*?\*\/|^\s*#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(?<=(?<!\w)<|<\/)([A-Za-z][\w.]*)|\b(import|export|from|default|function|return|const|let|var|type|interface|extends|implements|new|await|async|if|else|for|while|switch|case|break|class|public|private|readonly|as)\b(?!=)/g;

const STYLES = [
  "italic opacity-50",
  "text-orange-800 dark:text-orange-200",
  "font-semibold",
  "opacity-55",
];

function highlightLine(line: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const match of line.matchAll(TOKEN)) {
    const style = STYLES[match.slice(1).findIndex((group) => group !== undefined)];
    out.push(line.slice(last, match.index));
    out.push(
      <span key={match.index} className={style}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  out.push(line.slice(last));
  return out;
}

export function CodeBlock({
  code,
  language,
  filename,
  showLineNumbers = false,
  highlight = [],
  header,
  className,
}: CodeBlockProps) {
  const lines = code.replace(/\n$/, "").split("\n");
  const plain = language === "text";

  return (
    <div
      className={cn(
        "ui-card group/code relative overflow-hidden rounded-2xl bg-muted text-foreground",
        className,
      )}
    >
      {(header || filename) && (
        <div className="flex min-h-11 items-center pl-5 pr-14 pt-2 text-[0.8125rem] text-muted-foreground">
          {header ?? filename}
        </div>
      )}
      <div className="absolute -right-1 top-2.5 z-10 bg-inherit pr-3.5">
        <CopyButton code={code} />
      </div>
      <div className={cn("overflow-x-auto pb-5", header || filename ? "pt-1.5" : "pt-5")}>
        <pre className="w-max min-w-full font-mono text-[0.8125rem] leading-[1.75]">
          <code>
            {lines.map((line, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: lines never move
                key={i}
                className={cn(
                  "block pl-5 pr-14",
                  highlight.includes(i + 1) &&
                    "bg-foreground/[0.07] shadow-[inset_2px_0] shadow-orange-500",
                )}
              >
                {showLineNumbers && (
                  <span
                    aria-hidden
                    className="mr-5 inline-block w-5 select-none text-right tabular-nums opacity-35"
                  >
                    {i + 1}
                  </span>
                )}
                {plain ? line : highlightLine(line)}
                {"\n"}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy code"}
      className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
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
        {copied ? (
          <path d="M20 6 9 17l-5-5" />
        ) : (
          <>
            <rect x="9" y="8" width="11" height="12" rx="2" />
            <path d="M5 15V6a2 2 0 0 1 2-2h8" />
          </>
        )}
      </svg>
    </button>
  );
}
