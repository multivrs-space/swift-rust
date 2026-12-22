"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface SonnerToast {
  id: number;
  title: string;
  description?: string;
  tone?: "default" | "success" | "error";
}

const listeners = new Set<(toast: SonnerToast) => void>();
let counter = 0;

/** Shows a message in the nearest `<Toaster />`. Call it from anywhere in the browser. */
export function toast(
  title: string,
  options?: { description?: string; tone?: SonnerToast["tone"] },
) {
  const next: SonnerToast = {
    id: ++counter,
    title,
    description: options?.description,
    tone: options?.tone ?? "default",
  };
  for (const listener of listeners) listener(next);
}

const DOTS: Record<NonNullable<SonnerToast["tone"]>, string> = {
  default: "bg-muted-foreground",
  success: "bg-emerald-500",
  error: "bg-destructive",
};

export function Toaster({ duration = 5000 }: { duration?: number }) {
  const [toasts, setToasts] = React.useState<SonnerToast[]>([]);
  const [paused, setPaused] = React.useState(false);
  const dismiss = React.useCallback(
    (id: number) => setToasts((current) => current.filter((item) => item.id !== id)),
    [],
  );

  React.useEffect(() => {
    const add = (next: SonnerToast) => setToasts((current) => [...current, next]);
    listeners.add(add);
    return () => {
      listeners.delete(add);
    };
  }, []);

  return (
    <section
      aria-label="Notifications"
      aria-live="polite"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
    >
      {toasts.map((item) => (
        <ToastCard
          key={item.id}
          toast={item}
          duration={duration}
          paused={paused}
          dismiss={dismiss}
        />
      ))}
    </section>
  );
}

function ToastCard({
  toast: item,
  duration,
  paused,
  dismiss,
}: {
  toast: SonnerToast;
  duration: number;
  paused: boolean;
  dismiss: (id: number) => void;
}) {
  React.useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismiss(item.id), duration);
    return () => clearTimeout(timer);
  }, [paused, duration, dismiss, item.id]);

  return (
    <div
      role={item.tone === "error" ? "alert" : undefined}
      className="ui-pop pointer-events-auto flex items-start gap-3 rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"
    >
      <span
        aria-hidden
        className={cn("mt-1.5 size-2 shrink-0 rounded-full", DOTS[item.tone ?? "default"])}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{item.title}</p>
        {item.description ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{item.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => dismiss(item.id)}
        className="-m-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
