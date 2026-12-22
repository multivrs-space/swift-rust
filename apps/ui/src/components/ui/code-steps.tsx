"use client";

import * as React from "react";
import { tokenizeLine } from "@/components/ui/code-tokens";
import { cn } from "@/lib/utils";

export interface CodeStep {
  /** The whole file as it looks at this step. */
  code: string;
  /** What changes in this step. */
  title: string;
  /** Why it changes. */
  note?: React.ReactNode;
}

export interface CodeStepsProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** The versions of the code, in order. */
  steps: CodeStep[];
  filename?: string;
  /** Position of the step to start with, from 0. */
  defaultStep?: number;
  /** Called with the position of the new step. */
  onStepChange?: (step: number) => void;
  /** Milliseconds between steps when it should move on by itself. It stops when someone uses it. */
  playEvery?: number;
}

interface Piece {
  id: number;
  text: string;
  className?: string;
}

const MOVE = 480;
const LINE = 1.75;

function piecesOf(code: string): Omit<Piece, "id">[] {
  const lines = code.replace(/\n$/, "").split("\n");
  return lines.flatMap((line, at) => {
    const pieces = tokenizeLine(line).flatMap((token) =>
      token.className
        ? [token]
        : (token.text.match(/\s+|[\w$]+|[^\w\s$]/g) ?? []).map((text) => ({ text })),
    );
    return at < lines.length - 1 ? [...pieces, { text: "\n" }] : pieces;
  });
}

/** The longest run of pieces that both versions have in the same order, as pairs of positions. */
function shared(before: { text: string }[], after: { text: string }[]): [number, number][] {
  const wide = after.length + 1;
  const table = new Uint32Array((before.length + 1) * wide);
  const at = (row: number, column: number) => table[row * wide + column] as number;
  for (let row = before.length - 1; row >= 0; row--) {
    for (let column = after.length - 1; column >= 0; column--) {
      table[row * wide + column] =
        before[row]?.text === after[column]?.text
          ? at(row + 1, column + 1) + 1
          : Math.max(at(row + 1, column), at(row, column + 1));
    }
  }
  const pairs: [number, number][] = [];
  let row = 0;
  let column = 0;
  while (row < before.length && column < after.length) {
    if (before[row]?.text === after[column]?.text) pairs.push([row++, column++]);
    else if (at(row + 1, column) >= at(row, column + 1)) row++;
    else column++;
  }
  return pairs;
}

/** Gives each piece of the new code the id of the same piece in the old code. */
function carryOver(before: Piece[], code: string, newId: () => number): Piece[] {
  const after = piecesOf(code);
  const from = new Map(shared(before, after).map(([row, column]) => [column, row]));
  const used = new Set(from.values());

  const left = new Map<string, number[]>();
  before.forEach((piece, row) => {
    if (used.has(row) || !/\w{3}/.test(piece.text)) return;
    left.set(piece.text, [...(left.get(piece.text) ?? []), row]);
  });

  return after.map((piece, column) => {
    const row = from.get(column) ?? left.get(piece.text)?.shift();
    const old = row === undefined ? undefined : before[row];
    return { ...piece, id: old?.id ?? newId() };
  });
}

const numbered = (code: string): Piece[] => piecesOf(code).map((piece, id) => ({ ...piece, id }));

/** The lines, from 0, with something in them that the version before didn't have. */
function changedLines(before: string, code: string): number[] {
  const lines = new Set<number>();
  let line = 0;
  for (const piece of carryOver(numbered(before), code, () => -1)) {
    if (piece.text === "\n") line++;
    else if (piece.id === -1 && piece.text.trim()) lines.add(line);
  }
  return [...lines];
}

/** Code that changes step by step. What stays glides to its new place, so the change stands out. */
export function CodeSteps({
  steps,
  filename,
  defaultStep = 0,
  onStepChange,
  playEvery,
  className,
  ...props
}: CodeStepsProps) {
  const lastId = React.useRef(0);
  const [step, setStep] = React.useState(defaultStep);
  const [pieces, setPieces] = React.useState(() => numbered(steps[defaultStep]?.code ?? ""));
  const [touched, setTouched] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const root = React.useRef<HTMLElement>(null);
  const code = React.useRef<HTMLElement>(null);
  const leaving = React.useRef<HTMLDivElement>(null);
  const places = React.useRef<Map<string, DOMRect> | null>(null);

  const go = (next: number) => {
    const target = steps[next];
    if (!target || next === step || !code.current) return;
    const found = new Map<string, DOMRect>();
    for (const element of code.current.querySelectorAll<HTMLElement>("[data-piece]")) {
      found.set(element.dataset.piece as string, element.getBoundingClientRect());
    }
    places.current = found;

    const highest = Math.max(lastId.current, ...pieces.map((piece) => piece.id));
    lastId.current = highest;
    const after = carryOver(pieces, target.code, () => ++lastId.current);

    const layer = leaving.current;
    if (layer && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const kept = new Set(after.map((piece) => String(piece.id)));
      const area = layer.getBoundingClientRect();
      for (const element of code.current.querySelectorAll<HTMLElement>("[data-piece]")) {
        const id = element.dataset.piece as string;
        const place = found.get(id);
        if (kept.has(id) || !place) continue;
        const ghost = element.cloneNode(true) as HTMLElement;
        ghost.removeAttribute("data-piece");
        ghost.style.cssText = `position:absolute;left:${place.x - area.x}px;top:${place.y - area.y}px`;
        layer.append(ghost);
        const fade = ghost.animate(
          { opacity: [1, 0], filter: ["blur(0)", "blur(3px)"] },
          { duration: MOVE * 0.45, easing: "ease-out", fill: "forwards" },
        );
        fade.onfinish = () => ghost.remove();
        fade.oncancel = () => ghost.remove();
      }
    }

    setPieces(after);
    setStep(next);
    onStepChange?.(next);
  };

  React.useLayoutEffect(() => {
    const before = places.current;
    places.current = null;
    if (!before || !code.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const moves: (() => void)[] = [];
    for (const element of code.current.querySelectorAll<HTMLElement>("[data-piece]")) {
      for (const animation of element.getAnimations()) animation.cancel();
      const old = before.get(element.dataset.piece as string);
      if (!old) {
        moves.push(() =>
          element.animate(
            { opacity: [0, 1], filter: ["blur(3px)", "blur(0)"] },
            { duration: MOVE * 0.6, delay: MOVE * 0.55, easing: "ease-out", fill: "backwards" },
          ),
        );
        continue;
      }
      const place = element.getBoundingClientRect();
      const x = old.x - place.x;
      const y = old.y - place.y;
      if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue;
      moves.push(() =>
        element.animate(
          { transform: [`translate(${x}px, ${y}px)`, "none"] },
          { duration: MOVE, easing: "cubic-bezier(0.3, 0, 0.1, 1)" },
        ),
      );
    }
    for (const move of moves) move();
  });

  React.useEffect(() => {
    if (!root.current || !playEvery) return;
    const watcher = new IntersectionObserver(([entry]) =>
      setVisible(entry?.isIntersecting ?? false),
    );
    watcher.observe(root.current);
    return () => watcher.disconnect();
  }, [playEvery]);

  const latest = React.useRef(go);
  latest.current = go;
  React.useEffect(() => {
    if (!playEvery || touched || !visible) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = setTimeout(() => latest.current((step + 1) % steps.length), playEvery);
    return () => clearTimeout(next);
  }, [playEvery, touched, visible, step, steps.length]);

  const choose = (next: number) => {
    setTouched(true);
    go(next);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(steps[step]?.code ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const tallest = Math.max(...steps.map((s) => s.code.replace(/\n$/, "").split("\n").length));
  const current = steps[step];
  const before = steps[step - 1];
  const marks = React.useMemo(
    () => (before && current ? changedLines(before.code, current.code) : []),
    [before, current],
  );

  return (
    <section
      ref={root}
      aria-label={filename ?? "Code, step by step"}
      className={cn(
        "ui-card w-full overflow-hidden rounded-2xl bg-muted text-left text-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-11 items-center justify-between gap-4 pl-5 pr-2.5 pt-2 text-[0.8125rem] text-muted-foreground">
        <span className="truncate">{filename}</span>
        <IconButton label={copied ? "Copied" : "Copy code"} onClick={copy}>
          {copied ? (
            <path d="M20 6 9 17l-5-5" />
          ) : (
            <>
              <rect x="9" y="8" width="11" height="12" rx="2" />
              <path d="M5 15V6a2 2 0 0 1 2-2h8" />
            </>
          )}
        </IconButton>
      </div>

      <div className="overflow-x-auto pb-5 pt-1.5 font-mono text-[0.8125rem] leading-[1.75]">
        <div className="relative w-max min-w-full" style={{ minHeight: `${tallest * LINE}em` }}>
          {marks.map((line) => (
            <span
              key={line}
              aria-hidden
              className="absolute inset-x-0 h-[1.75em] bg-foreground/[0.06] shadow-[inset_2px_0] shadow-orange-500"
              style={{ top: `${line * LINE}em` }}
            />
          ))}
          <pre className="relative px-5">
            <code ref={code}>
              {pieces.map((piece) =>
                piece.text.trim() ? (
                  <span
                    key={piece.id}
                    data-piece={piece.id}
                    className={cn("inline-block whitespace-pre", piece.className)}
                  >
                    {piece.text}
                  </span>
                ) : (
                  <React.Fragment key={piece.id}>{piece.text}</React.Fragment>
                ),
              )}
            </code>
          </pre>
          <div ref={leaving} aria-hidden className="pointer-events-none absolute inset-0" />
        </div>
      </div>

      <div className="border-t border-foreground/10 px-5 pt-4 text-sm leading-relaxed">
        <div className="grid">
          {steps.map((s, at) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
              key={at}
              aria-hidden
              className={cn("col-start-1 row-start-1", at !== step && "invisible")}
            >
              <p className="font-medium">{s.title}</p>
              {s.note && <p className="mt-1 text-pretty text-muted-foreground">{s.note}</p>}
            </div>
          ))}
        </div>
        <div className="sr-only" aria-live={playEvery && !touched ? "off" : "polite"}>
          <p>
            Step {step + 1} of {steps.length}: {current?.title}
          </p>
          {current?.note && <p>{current.note}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 px-2.5 py-1.5 text-muted-foreground">
        <IconButton label="Previous step" disabled={step === 0} onClick={() => choose(step - 1)}>
          <path d="m15 6-6 6 6 6" />
        </IconButton>
        <div className="flex min-w-0 flex-1 gap-1">
          {steps.map((s, at) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
              key={at}
              type="button"
              title={s.title}
              aria-label={`Step ${at + 1}: ${s.title}`}
              aria-current={at === step ? "step" : undefined}
              onClick={() => choose(at)}
              className="group/step h-8 min-w-6 flex-1 cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                className={cn(
                  "block h-1 rounded-full transition-colors duration-300",
                  at <= step
                    ? "bg-foreground"
                    : "bg-foreground/15 group-hover/step:bg-foreground/30",
                )}
              />
            </button>
          ))}
        </div>
        <IconButton
          label="Next step"
          disabled={step === steps.length - 1}
          onClick={() => choose(step + 1)}
        >
          <path d="m9 6 6 6-6 6" />
        </IconButton>
      </div>
    </section>
  );
}

function IconButton({
  label,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-disabled:cursor-default aria-disabled:opacity-35"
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
        {children}
      </svg>
    </button>
  );
}
