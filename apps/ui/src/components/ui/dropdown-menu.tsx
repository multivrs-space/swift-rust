"use client";
import * as React from "react";
import {
  MenuItem,
  type MenuItemProps,
  MenuLabel,
  MenuPanel,
  MenuSeparator,
  MenuShortcut,
} from "@/components/ui/menu";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

const DropdownContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  close: () => void;
  id: string;
} | null>(null);

function useDropdown(part: string) {
  const context = React.useContext(DropdownContext);
  if (!context) throw new Error(`${part} must be used inside <DropdownMenu>`);
  return context;
}

export function DropdownMenu({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const close = () => {
    setOpen(false);
    ref.current?.querySelector<HTMLElement>("[aria-haspopup=menu]")?.focus();
  };
  useDismiss(ref, open, (byKeyboard) => (byKeyboard ? close() : setOpen(false)));
  return (
    <DropdownContext.Provider value={{ open, setOpen, close, id }}>
      <div ref={ref} className={cn("relative inline-block", className)}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownMenuTrigger({
  asChild,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const { open, setOpen, id } = useDropdown("DropdownMenuTrigger");
  const shared = {
    ...props,
    id: `${id}trigger`,
    "aria-haspopup": "menu" as const,
    "aria-expanded": open,
    onClick: () => setOpen(!open),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      setOpen(true);
    },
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

export function DropdownMenuContent({
  align = "start",
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  align?: "start" | "end" | "center";
}) {
  const { open, close, id } = useDropdown("DropdownMenuContent");
  if (!open) return null;
  return (
    <MenuPanel
      onClose={close}
      aria-labelledby={`${id}trigger`}
      className={cn(
        "absolute top-full mt-1",
        align === "end" && "right-0",
        align === "center" && "left-1/2 -translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuItem(props: MenuItemProps) {
  return <MenuItem {...props} />;
}

export function DropdownMenuSeparator(props: React.HTMLAttributes<HTMLHRElement>) {
  return <MenuSeparator {...props} />;
}

export function DropdownMenuLabel(props: React.HTMLAttributes<HTMLDivElement>) {
  return <MenuLabel {...props} />;
}

export function DropdownMenuShortcut(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <MenuShortcut {...props} />;
}
