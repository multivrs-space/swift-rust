"use client";
import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

export function DatePicker({
  value: controlled,
  defaultValue,
  onChange,
  isDisabled,
  placeholder = "Pick a date",
  className,
}: {
  value?: Date | null;
  defaultValue?: Date;
  onChange?: (d: Date) => void;
  /** Return true for days that can't be chosen. */
  isDisabled?: (date: Date) => boolean;
  placeholder?: string;
  className?: string;
}) {
  const [internal, setInternal] = React.useState<Date | null>(defaultValue ?? null);
  const value = controlled !== undefined ? controlled : internal;
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  const trigger = React.useRef<HTMLButtonElement>(null);
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  useDismiss(ref, open, close);

  React.useEffect(() => {
    if (open) ref.current?.querySelector<HTMLElement>("[data-day][tabindex='0']")?.focus();
  }, [open]);

  const pick = (d: Date) => {
    if (controlled === undefined) setInternal(d);
    onChange?.(d);
    close(true);
  };

  return (
    <div ref={ref} className={cn("relative inline-block", className)}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="ui-field inline-flex h-9 w-56 items-center gap-2 rounded-lg border border-input bg-background px-3 text-left text-sm shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <span className={cn(!value && "text-muted-foreground")}>
          {value
            ? value.toLocaleDateString("en", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : placeholder}
        </span>
      </button>
      {open && (
        <div role="dialog" aria-label={placeholder} className="absolute z-50 mt-1.5">
          <Calendar
            value={value}
            onChange={pick}
            isDisabled={isDisabled}
            className="bg-popover shadow-lg"
          />
        </div>
      )}
    </div>
  );
}
