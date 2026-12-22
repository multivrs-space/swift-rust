"use client";
import * as React from "react";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

const PopoverContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  id: string;
} | null>(null);

function usePopover(part: string) {
  const context = React.useContext(PopoverContext);
  if (!context) throw new Error(`${part} must be used inside <Popover>`);
  return context;
}

export function Popover({
  open: controlled,
  onOpenChange,
  className,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const [internal, setInternal] = React.useState(false);
  const open = controlled ?? internal;
  const setOpen = (next: boolean) => {
    if (controlled === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  useDismiss(ref, open, (byKeyboard) => {
    setOpen(false);
    if (byKeyboard) ref.current?.querySelector<HTMLElement>("[aria-haspopup=dialog]")?.focus();
  });
  return (
    <PopoverContext.Provider value={{ open, setOpen, id }}>
      <div ref={ref} className={cn("relative inline-block", className)}>
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

export function PopoverTrigger({
  asChild,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const { open, setOpen, id } = usePopover("PopoverTrigger");
  const shared = {
    ...props,
    "aria-haspopup": "dialog" as const,
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
    onClick: () => setOpen(!open),
  };
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<object>, shared);
  }
  return (
    <button type="button" {...shared}>
      {children}
    </button>
  );
}

export function PopoverContent({
  align = "start",
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { align?: "start" | "end" | "center" }) {
  const { open, id } = usePopover("PopoverContent");
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);
  if (!open) return null;
  return (
    <div
      ref={ref}
      id={id}
      role="dialog"
      tabIndex={-1}
      className={cn(
        "ui-pop absolute top-full z-50 mt-1.5 w-72 rounded-lg border border-border bg-popover p-4 text-sm text-popover-foreground shadow-lg outline-hidden",
        align === "end" && "right-0",
        align === "center" && "left-1/2 -translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}
