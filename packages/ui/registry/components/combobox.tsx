"use client";
import * as React from "react";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the control, for example "Country". */
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
}

export function Combobox({
  options,
  value: controlled,
  defaultValue = "",
  onValueChange,
  label,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results.",
  className,
}: ComboboxProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const value = controlled ?? internal;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const root = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const search = React.useRef<HTMLInputElement>(null);
  const id = React.useId();

  const selected = options.find((option) => option.value === value);
  const matches = options.filter((option) =>
    option.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const close = (refocus: boolean) => {
    setOpen(false);
    setQuery("");
    if (refocus) trigger.current?.focus();
  };
  useDismiss(root, open, close);

  React.useEffect(() => {
    if (open) search.current?.focus();
  }, [open]);

  React.useEffect(() => {
    if (open)
      document.getElementById(`${id}option-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const show = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((option) => option.value === value),
      ),
    );
    setOpen(true);
  };

  const choose = (next: string) => {
    if (controlled === undefined) setInternal(next);
    onValueChange?.(next);
    close(true);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = matches.length - 1;
    if (event.key === "ArrowDown") setActive((index) => (index >= last ? 0 : index + 1));
    else if (event.key === "ArrowUp") setActive((index) => (index <= 0 ? last : index - 1));
    else if (event.key === "Enter") {
      const match = matches[active];
      if (match) choose(match.value);
    } else return;
    event.preventDefault();
  };

  return (
    <div ref={root} className={cn("relative inline-block w-full max-w-xs", className)}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label ? `${label}: ${selected?.label ?? placeholder}` : undefined}
        onClick={() => (open ? close(false) : show())}
        onKeyDown={(event) => {
          if (open || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
          event.preventDefault();
          show();
        }}
        className="ui-field flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <span className={cn("truncate", !selected && "text-muted-foreground")}>
          {selected?.label ?? placeholder}
        </span>
        <svg
          viewBox="0 0 24 24"
          className="size-4 shrink-0 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="m8 9 4-4 4 4M8 15l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="ui-pop absolute z-50 mt-1.5 w-full overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-lg">
          <input
            ref={search}
            role="combobox"
            aria-expanded
            aria-controls={`${id}list`}
            aria-activedescendant={matches[active] ? `${id}option-${active}` : undefined}
            aria-label={searchPlaceholder}
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={searchPlaceholder}
            className="w-full border-b border-border bg-transparent px-3 py-2 text-sm outline-hidden placeholder:text-muted-foreground"
          />
          <div
            id={`${id}list`}
            role="listbox"
            tabIndex={-1}
            aria-label={label ?? placeholder}
            className="max-h-56 overflow-y-auto p-1"
          >
            {matches.map((option, index) => (
              <button
                key={option.value}
                id={`${id}option-${index}`}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={option.value === value}
                onMouseMove={() => setActive(index)}
                onClick={() => choose(option.value)}
                className={cn(
                  "ui-row flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm",
                  index === active && "ui-on bg-muted",
                )}
              >
                {option.label}
                {option.value === value && (
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden
                  >
                    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>
          {matches.length === 0 && (
            <p role="status" className="px-3 pb-6 pt-5 text-center text-sm text-muted-foreground">
              {emptyText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
