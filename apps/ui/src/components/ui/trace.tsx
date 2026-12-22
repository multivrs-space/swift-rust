import type * as React from "react";
import { cn } from "@/lib/utils";

export type TraceStatus = "done" | "running" | "failed" | "waiting";

const STATUS_TEXT: Record<TraceStatus, string> = {
  done: "Done",
  running: "Running",
  failed: "Failed",
  waiting: "Waiting",
};

const DOTS: Record<TraceStatus, string> = {
  done: "border-foreground bg-foreground",
  running: "border-foreground bg-background motion-safe:animate-pulse",
  failed: "border-destructive bg-destructive",
  waiting: "border-border bg-background",
};

/** A list of steps, such as what an assistant or a job did and in which order. */
export function Trace({ className, ...props }: React.OlHTMLAttributes<HTMLOListElement>) {
  return <ol className={cn("flex w-full flex-col text-sm", className)} {...props} />;
}

export interface TraceStepProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> {
  title: React.ReactNode;
  status?: TraceStatus;
  /** Shown at the end of the line, such as a duration. */
  meta?: React.ReactNode;
  /** Start with the details open. */
  defaultOpen?: boolean;
  /** Details. When given, the step can be opened and closed. */
  children?: React.ReactNode;
}

export function TraceStep({
  title,
  status = "done",
  meta,
  defaultOpen = false,
  className,
  children,
  ...props
}: TraceStepProps) {
  const line = (
    <>
      <span className={cn("min-w-0 flex-1", status === "waiting" && "text-muted-foreground")}>
        {title}
        <span className={cn(status === "failed" ? "ml-2 text-destructive" : "sr-only")}>
          {STATUS_TEXT[status]}
        </span>
      </span>
      {meta ? (
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{meta}</span>
      ) : null}
    </>
  );
  return (
    <li
      data-status={status}
      className={cn(
        "relative pb-4 pl-6 last:pb-0",
        "before:absolute before:bottom-0 before:left-[4.5px] before:top-3 before:w-px before:bg-border last:before:hidden",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn("absolute left-0 top-[5px] size-2.5 rounded-full border-2", DOTS[status])}
      />
      {children ? (
        <details open={defaultOpen} className="group">
          <summary className="flex cursor-pointer list-none items-baseline gap-3 rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
            {line}
            <svg
              viewBox="0 0 24 24"
              className="size-3.5 shrink-0 self-center text-muted-foreground transition-transform group-open:rotate-90"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className="mt-2 text-muted-foreground">{children}</div>
        </details>
      ) : (
        <div className="flex items-baseline gap-3">{line}</div>
      )}
    </li>
  );
}
