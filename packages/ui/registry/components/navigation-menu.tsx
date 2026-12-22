"use client";
import * as React from "react";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

const NavigationItemContext = React.createContext("");

const NavigationMenuContext = React.createContext<{
  openValue: string | null;
  setOpenValue: (v: string | null) => void;
} | null>(null);

export function NavigationMenu({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const [openValue, setOpenValue] = React.useState<string | null>(null);
  const ref = React.useRef<HTMLElement>(null);
  useDismiss(ref, openValue !== null, () => setOpenValue(null));
  return (
    <NavigationMenuContext.Provider value={{ openValue, setOpenValue }}>
      <nav ref={ref} aria-label="Main" className={cn("relative", className)} {...props}>
        {children}
      </nav>
    </NavigationMenuContext.Provider>
  );
}

export function NavigationMenuList({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <ul className={cn("flex items-center gap-1", className)}>{children}</ul>;
}

function useNavigationMenu(part: string) {
  const context = React.useContext(NavigationMenuContext);
  if (!context) throw new Error(`${part} must be used inside <NavigationMenu>`);
  return context;
}

export function NavigationMenuItem({
  value,
  children,
}: {
  value: string;
  children: React.ReactNode;
}) {
  const { setOpenValue } = useNavigationMenu("NavigationMenuItem");
  return (
    <NavigationItemContext.Provider value={value}>
      <li
        onPointerEnter={(event) => event.pointerType === "mouse" && setOpenValue(value)}
        onPointerLeave={(event) => event.pointerType === "mouse" && setOpenValue(null)}
        className="relative"
      >
        {children}
      </li>
    </NavigationItemContext.Provider>
  );
}

export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { openValue, setOpenValue } = useNavigationMenu("NavigationMenuTrigger");
  const value = React.useContext(NavigationItemContext);
  const open = openValue === value;
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={(event) => setOpenValue(open && event.detail === 0 ? null : value)}
      className={cn(
        "ui-row inline-flex h-9 items-center gap-1 rounded-md px-3 py-1 text-sm hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    >
      {children}
      <svg
        viewBox="0 0 24 24"
        className={cn("size-3 transition-transform", open && "rotate-180")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d="M6 9l6 6 6-6" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function NavigationMenuContent({
  value,
  className,
  children,
}: {
  /** Defaults to the value of the item it sits in. */
  value?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { openValue } = useNavigationMenu("NavigationMenuContent");
  const itemValue = React.useContext(NavigationItemContext);
  if (openValue !== (value ?? itemValue)) return null;
  return (
    <div className="absolute left-0 top-full z-50 pt-1.5">
      <div
        className={cn(
          "ui-pop min-w-[200px] rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-lg",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function NavigationMenuLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "ui-row block rounded-sm px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
    >
      {children}
    </a>
  );
}
