"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

const CollapsibleContext = React.createContext<{
  open: boolean;
  toggle: () => void;
  id: string;
} | null>(null);

export function Collapsible({
  defaultOpen = false,
  open: controlled,
  onOpenChange,
  className,
  children,
}: {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const [internal, setInternal] = React.useState(defaultOpen);
  const id = React.useId();
  const open = controlled ?? internal;
  const toggle = () => {
    const next = !open;
    if (controlled === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return (
    <CollapsibleContext.Provider value={{ open, toggle, id }}>
      <div className={className}>{children}</div>
    </CollapsibleContext.Provider>
  );
}

export function CollapsibleTrigger({
  className,
  children,
  asChild,
}: {
  className?: string;
  children: React.ReactNode;
  asChild?: boolean;
}) {
  const ctx = React.useContext(CollapsibleContext);
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(
      children as React.ReactElement<React.ButtonHTMLAttributes<HTMLButtonElement>>,
      {
        "aria-expanded": ctx?.open,
        "aria-controls": ctx?.open ? ctx.id : undefined,
        onClick: () => ctx?.toggle(),
      },
    );
  }
  return (
    <button
      type="button"
      onClick={() => ctx?.toggle()}
      aria-expanded={ctx?.open}
      aria-controls={ctx?.open ? ctx.id : undefined}
      className={className}
    >
      {children}
    </button>
  );
}

export function CollapsibleContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(CollapsibleContext);
  if (!ctx?.open) return null;
  return (
    <div id={ctx.id} className={cn("overflow-hidden", className)}>
      {children}
    </div>
  );
}
