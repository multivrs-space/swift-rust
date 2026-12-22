"use client";
import * as React from "react";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

/**
 * swift-rust ui · Accordion
 *
 * variant — default (divided), outline (separated items), secondary, ghost
 * size    — sm, default, lg
 * design  — a look from designs.css, such as glass or brutal
 *
 * variant/size/design are set once on <Accordion> and flow to items via context.
 */

export type AccordionVariant = "default" | "outline" | "secondary" | "ghost";
export type AccordionSize = "default" | "sm" | "lg";
export type AccordionDesign = Design;

// Item chrome. The default variant is a classic divided list; the others render
// separated, surfaced items so designs (glass, brutal, …) have a card to paint.
const ITEM_VARIANTS: Record<AccordionVariant, string> = {
  default: "border-b border-border last:border-b-0",
  outline: "ui-card mb-2 rounded-lg border border-border px-4 last:mb-0",
  secondary: "ui-card mb-2 rounded-lg bg-secondary px-4 text-secondary-foreground last:mb-0",
  ghost: "rounded-lg px-2 hover:bg-secondary/50",
};

const TRIGGER_SIZES: Record<AccordionSize, string> = {
  sm: "py-3 text-xs",
  default: "py-4 text-sm",
  lg: "py-5 text-base",
};

const CONTENT_SIZES: Record<AccordionSize, string> = {
  sm: "pb-3 text-xs",
  default: "pb-4 text-sm",
  lg: "pb-5 text-base",
};

interface AccordionContextValue {
  openItems: Set<string>;
  toggle: (value: string) => void;
  type: "single" | "multiple";
  variant: AccordionVariant;
  size: AccordionSize;
  design?: AccordionDesign;
}

export const AccordionContext = React.createContext<AccordionContextValue | null>(null);

function useAccordion(): AccordionContextValue {
  const ctx = React.useContext(AccordionContext);
  if (!ctx) throw new Error("Accordion components must be used inside <Accordion>");
  return ctx;
}

export interface AccordionProps {
  type?: "single" | "multiple";
  defaultValue?: string | string[];
  variant?: AccordionVariant;
  size?: AccordionSize;
  design?: AccordionDesign;
  className?: string;
  children: React.ReactNode;
}

export function Accordion({
  type = "single",
  defaultValue,
  variant = "default",
  size = "default",
  design,
  className,
  children,
}: AccordionProps) {
  const [openItems, setOpenItems] = React.useState<Set<string>>(
    () => new Set(Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : []),
  );
  const toggle = (value: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else if (type === "single") {
        next.clear();
        next.add(value);
      } else next.add(value);
      return next;
    });
  };
  return (
    <AccordionContext.Provider value={{ openItems, toggle, type, variant, size, design }}>
      <div className={className}>{children}</div>
    </AccordionContext.Provider>
  );
}

const AccordionItemContext = React.createContext<{ value: string; id: string } | null>(null);

export function AccordionItem({
  value,
  disabled,
  className,
  children,
}: {
  value: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { openItems, variant, design } = useAccordion();
  const id = React.useId();
  return (
    <AccordionItemContext.Provider value={{ value, id }}>
      <div
        data-value={value}
        data-disabled={disabled ? "" : undefined}
        data-state={openItems.has(value) ? "open" : "closed"}
        className={cn(
          ITEM_VARIANTS[variant],
          variant !== "default" && designClass(design),
          variant !== "default" && design !== "flat" && "mb-3 last:mb-0",
          className,
        )}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export function AccordionTrigger({
  value: ownValue,
  disabled,
  className,
  children,
}: {
  /** Defaults to the value of the item it sits in. */
  value?: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = useAccordion();
  const item = React.useContext(AccordionItemContext);
  const value = ownValue ?? item?.value ?? "";
  const open = ctx.openItems.has(value);
  return (
    <button
      type="button"
      disabled={disabled}
      id={item ? `${item.id}trigger` : undefined}
      aria-expanded={open}
      aria-controls={item && open ? `${item.id}content` : undefined}
      data-state={open ? "open" : "closed"}
      onClick={() => ctx.toggle(value)}
      className={cn(
        "flex w-full items-center justify-between gap-4 text-left font-medium transition-all",
        "rounded-md hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
        "disabled:pointer-events-none disabled:opacity-50",
        TRIGGER_SIZES[ctx.size],
        className,
      )}
    >
      {children}
      <svg
        viewBox="0 0 24 24"
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
          open && "rotate-180",
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function AccordionContent({
  value: ownValue,
  className,
  children,
}: {
  /** Defaults to the value of the item it sits in. */
  value?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = useAccordion();
  const item = React.useContext(AccordionItemContext);
  if (!ctx.openItems.has(ownValue ?? item?.value ?? "")) return null;
  return (
    <div
      id={item ? `${item.id}content` : undefined}
      data-state="open"
      className={cn("text-muted-foreground", CONTENT_SIZES[ctx.size], className)}
    >
      {children}
    </div>
  );
}
