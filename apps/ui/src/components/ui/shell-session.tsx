"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ShellTone = "default" | "muted" | "success" | "warning" | "error";

export interface ShellLine {
  text: string;
  tone?: ShellTone;
}

export interface ShellStep {
  /** What is typed. */
  command: string;
  /** What it prints. */
  output?: (string | ShellLine)[];
  /** Milliseconds it runs before it prints. The time is shown beside the command. */
  runs?: number;
}

export interface ShellSessionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The commands to play, in order. */
  steps: ShellStep[];
  /** Shown at the top. It also names the session for screen readers. */
  title?: string;
  /** Shown before each command. It is not copied. */
  prompt?: string;
  /** Characters typed each second. */
  typingSpeed?: number;
  /** Starts by itself when it scrolls into view. */
  autoPlay?: boolean;
  /** Starts over a few seconds after it ends. */
  loop?: boolean;
}

const TONES: Record<ShellTone, string> = {
  default: "",
  muted: "text-muted-foreground",
  success: "text-emerald-700 dark:text-emerald-400",
  warning: "text-amber-700 dark:text-amber-300",
  error: "text-red-700 dark:text-red-400",
};

const BEFORE_TYPING = 350;
const AFTER_TYPING = 220;
const EACH_LINE = 70;
const AFTER_STEP = 650;
const BEFORE_LOOP = 3500;

interface Timing {
  start: number;
  typing: number;
  typed: number;
  printing: number;
  end: number;
}

function schedule(steps: ShellStep[], typingSpeed: number): Timing[] {
  let at = 0;
  return steps.map((step) => {
    const start = at;
    const typing = start + BEFORE_TYPING;
    const typed = typing + (step.command.length / Math.max(1, typingSpeed)) * 1000;
    const printing = typed + AFTER_TYPING + (step.runs ?? 0);
    at = printing + (step.output?.length ?? 0) * EACH_LINE + AFTER_STEP;
    return { start, typing, typed, printing, end: at };
  });
}

const lineOf = (line: string | ShellLine): ShellLine =>
  typeof line === "string" ? { text: line } : line;

/** Text that keeps its place before it is shown, so nothing on the page moves. */
const unseen = (hidden: boolean) => (hidden ? "invisible noscript:visible" : "");

/** Plays back commands and what they print. */
export function ShellSession({
  steps,
  title = "Terminal",
  prompt = "$",
  typingSpeed = 28,
  autoPlay = true,
  loop = false,
  className,
  ...props
}: ShellSessionProps) {
  const root = React.useRef<HTMLElement>(null);
  const timings = React.useMemo(() => schedule(steps, typingSpeed), [steps, typingSpeed]);
  const total = timings.at(-1)?.end ?? 0;
  const [time, setTime] = React.useState(autoPlay ? 0 : total);
  const [playing, setPlaying] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const started = React.useRef(!autoPlay);
  const done = time >= total;

  React.useEffect(() => {
    if (!root.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        const inView = entry?.isIntersecting ?? false;
        setVisible(inView);
        if (!inView || started.current) return;
        started.current = true;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) setTime(Number.MAX_VALUE);
        else setPlaying(true);
      },
      { threshold: 0.3 },
    );
    watcher.observe(root.current);
    return () => watcher.disconnect();
  }, []);

  React.useEffect(() => {
    if (!playing || !visible || done) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const passed = Math.min(100, now - last);
      last = now;
      setTime((before) => Math.min(total, before + passed));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, done, total]);

  React.useEffect(() => {
    if (!playing || !done) return;
    if (!loop) {
      setPlaying(false);
      return;
    }
    const again = setTimeout(() => setTime(0), BEFORE_LOOP);
    return () => clearTimeout(again);
  }, [playing, done, loop]);

  const toggle = () => {
    started.current = true;
    if (done) setTime(0);
    setPlaying(done || !playing);
  };

  const showStep = (timing: Timing) => {
    started.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      setTime(timing.end);
      return;
    }
    setTime(timing.start);
    setPlaying(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(steps.map((step) => step.command).join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const running = playing && !done;
  const now = timings.findIndex((timing) => time < timing.end);
  const cursorAt = now === -1 ? steps.length - 1 : now;

  return (
    <section
      ref={root}
      aria-label={title}
      className={cn(
        "ui-card w-full overflow-hidden rounded-2xl bg-muted text-left text-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-11 items-center justify-between gap-4 pl-5 pr-2.5 pt-2 text-[0.8125rem] text-muted-foreground">
        <span className="truncate">{title}</span>
        <IconButton label={copied ? "Copied" : "Copy the commands"} onClick={copy}>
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

      <div className="sr-only">
        {steps.map((step, at) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
          <div key={at}>
            <code>{step.command}</code>
            {step.output?.map((line, row) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: lines never move
              <p key={row}>{lineOf(line).text}</p>
            ))}
          </div>
        ))}
      </div>

      <div
        aria-hidden
        className="space-y-3 px-5 pb-4 pt-2 font-mono text-[0.8125rem] leading-[1.7]"
      >
        {steps.map((step, at) => {
          const timing = timings[at] as Timing;
          const typed = Math.floor(
            Math.min(1, Math.max(0, (time - timing.typing) / (timing.typed - timing.typing || 1))) *
              step.command.length,
          );
          const ran = Math.min(step.runs ?? 0, Math.max(0, time - timing.typed - AFTER_TYPING));
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
            <div key={at} className={unseen(time < timing.start)}>
              <div className="flex gap-3">
                <span className="select-none text-muted-foreground">{prompt}</span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap font-medium [overflow-wrap:anywhere]">
                  {step.command.slice(0, typed)}
                  {at === cursorAt && time < timing.printing && (
                    <span className="relative">
                      <span
                        className={cn(
                          "absolute left-0 top-0 h-[1.25em] w-[0.6em] bg-current",
                          !running && "opacity-40",
                        )}
                      />
                    </span>
                  )}
                  <span className={unseen(typed < step.command.length)}>
                    {step.command.slice(typed)}
                  </span>
                </span>
                {step.runs ? (
                  <span
                    className={cn(
                      "shrink-0 tabular-nums text-muted-foreground",
                      unseen(time < timing.typed + AFTER_TYPING),
                    )}
                  >
                    {(ran / 1000).toFixed(1)}s
                  </span>
                ) : null}
              </div>
              {step.output?.map((line, row) => {
                const { text, tone = "default" } = lineOf(line);
                return (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: lines never move
                    key={row}
                    className={cn(
                      "min-h-[1.7em] whitespace-pre-wrap [overflow-wrap:anywhere]",
                      TONES[tone],
                      unseen(time < timing.printing + row * EACH_LINE),
                    )}
                  >
                    {text}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 border-t border-foreground/10 py-1.5 pl-2.5 pr-5 text-muted-foreground">
        <IconButton label={done ? "Play again" : playing ? "Pause" : "Play"} onClick={toggle}>
          {done ? (
            <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" />
          ) : playing ? (
            <path d="M9 6v12M15 6v12" />
          ) : (
            <path d="M8 5.5v13l10-6.5z" />
          )}
        </IconButton>
        <div className="flex min-w-0 flex-1 gap-1">
          {steps.map((step, at) => {
            const timing = timings[at] as Timing;
            const length = timing.end - timing.start;
            const part = Math.min(1, Math.max(0, (time - timing.start) / length));
            return (
              <button
                // biome-ignore lint/suspicious/noArrayIndexKey: steps never move
                key={at}
                type="button"
                title={step.command}
                aria-label={`Play from ${step.command}`}
                aria-current={at === now ? "step" : undefined}
                onClick={() => showStep(timing)}
                style={{ flexGrow: length }}
                className="group/step h-8 min-w-6 basis-0 cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="block h-1 overflow-hidden rounded-full bg-foreground/15 transition-colors group-hover/step:bg-foreground/30">
                  <span
                    className="block h-full origin-left bg-foreground"
                    style={{ transform: `scaleX(${part})` }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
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
