"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface CalendarProps {
  value?: Date | null;
  defaultValue?: Date;
  onChange?: (date: Date) => void;
  /** Return true for days that can't be chosen. */
  isDisabled?: (date: Date) => boolean;
  /** Language for month and day names, such as "de". Defaults to English. */
  locale?: string;
  className?: string;
}

const DAY = 86_400_000;

function sameDay(a: Date | null | undefined, b: Date) {
  return a?.toDateString() === b.toDateString();
}

function shiftDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function shiftMonths(date: Date, months: number) {
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), last));
}

export function Calendar({
  value: controlled,
  defaultValue,
  onChange,
  isDisabled,
  locale = "en",
  className,
}: CalendarProps) {
  const [internal, setInternal] = React.useState<Date | null>(defaultValue ?? null);
  const value = controlled !== undefined ? controlled : internal;
  const [cursor, setCursor] = React.useState<Date>(() => value ?? new Date());
  const grid = React.useRef<HTMLDivElement>(null);
  const moveFocus = React.useRef(false);

  React.useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${cursor.getDate()}"]`)?.focus();
  }, [cursor]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const days = Array.from(
    { length: new Date(year, month + 1, 0).getDate() },
    (_, index) => new Date(year, month, index + 1),
  );
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Date(4 * DAY + (index - 1) * DAY).toLocaleDateString(locale, {
      weekday: "short",
      timeZone: "UTC",
    }),
  );
  const today = new Date();

  const pick = (date: Date) => {
    setCursor(date);
    if (controlled === undefined) setInternal(date);
    onChange?.(date);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const weekday = cursor.getDay();
    const days: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday,
      End: 6 - weekday,
    };
    const months: Record<string, number> = { PageUp: -1, PageDown: 1 };
    const byDays = days[event.key];
    const byMonths = months[event.key];
    if (byDays === undefined && byMonths === undefined) return;
    const next =
      byDays === undefined ? shiftMonths(cursor, byMonths ?? 0) : shiftDays(cursor, byDays);
    event.preventDefault();
    moveFocus.current = true;
    setCursor(next);
  };

  const step = (months: number, label: string, path: string) => (
    <button
      type="button"
      onClick={() => setCursor(shiftMonths(cursor, months))}
      aria-label={label}
      className="inline-flex size-8 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  return (
    <div
      className={cn(
        "ui-card w-fit rounded-xl border border-border bg-card p-3 text-card-foreground",
        className,
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        {step(-1, "Previous month", "m15 18-6-6 6-6")}
        <span aria-live="polite" className="text-sm font-medium">
          {cursor.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        </span>
        {step(1, "Next month", "m9 18 6-6-6-6")}
      </div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: arrow keys move between the day buttons inside */}
      <div ref={grid} onKeyDown={onKeyDown} className="grid grid-cols-7 gap-1">
        {weekdays.map((name) => (
          <div
            key={name}
            aria-hidden
            className="flex h-8 items-center justify-center text-xs text-muted-foreground"
          >
            {name}
          </div>
        ))}
        {days.map((date) => {
          const selected = sameDay(value, date);
          return (
            <button
              key={date.getDate()}
              type="button"
              data-day={date.getDate()}
              tabIndex={sameDay(cursor, date) ? 0 : -1}
              aria-label={date.toLocaleDateString(locale, { dateStyle: "full" })}
              aria-pressed={selected}
              aria-current={sameDay(today, date) ? "date" : undefined}
              disabled={isDisabled?.(date)}
              onClick={() => pick(date)}
              style={date.getDate() === 1 ? { gridColumnStart: date.getDay() + 1 } : undefined}
              className={cn(
                "flex size-8 items-center justify-center rounded-md text-sm tabular-nums transition-colors hover:bg-muted",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40",
                "aria-[current=date]:font-semibold aria-[current=date]:underline aria-[current=date]:underline-offset-4",
                selected && "ui-fill bg-primary text-primary-foreground hover:bg-primary/90",
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
