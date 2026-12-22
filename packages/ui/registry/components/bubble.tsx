import type * as React from "react";
import { cn } from "@/lib/utils";

export type BubbleSide = "start" | "end";
export type BubbleVariant = "default" | "solid" | "outline" | "plain";

const VARIANTS: Record<BubbleVariant, string> = {
  default: "ui-card ui-shape bg-muted text-foreground",
  solid: "ui-solid ui-shape bg-primary text-primary-foreground",
  outline: "ui-card ui-shape border border-border bg-background text-foreground",
  plain: "px-0 text-foreground",
};

export interface BubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** "end" is for the reader's own messages. */
  side?: BubbleSide;
  variant?: BubbleVariant;
}

export function Bubble({
  side = "start",
  variant = side === "end" ? "solid" : "default",
  className,
  ...props
}: BubbleProps) {
  return (
    <div
      data-side={side}
      className={cn(
        "w-fit max-w-[min(34rem,85%)] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-6",
        "[&_a]:underline [&_a]:underline-offset-4",
        side === "end" ? "ml-auto rounded-br-md" : "rounded-bl-md",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}

/** Keeps several bubbles from one person close together. */
export function BubbleGroup({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex w-full flex-col gap-1", className)} {...props} />;
}

export interface BubbleReactionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The reaction itself. */
  emoji: string;
  /** What the emoji means, such as "Thumbs up". */
  label: string;
  count?: number;
  /** Whether the reader has reacted with it. */
  active?: boolean;
}

export function BubbleReaction({
  emoji,
  label,
  count = 1,
  active = false,
  className,
  ...props
}: BubbleReactionProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${label}, ${count}`}
      className={cn(
        "ui-control ui-shape inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs tabular-nums transition-colors",
        "hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
        active ? "border-foreground bg-muted font-medium" : "border-border bg-background",
        className,
      )}
      {...props}
    >
      <span aria-hidden>{emoji}</span>
      <span aria-hidden>{count}</span>
    </button>
  );
}
