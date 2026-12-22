"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface DockValue {
  active: string | undefined;
  toggle: (id: string) => void;
}

const DockContext = React.createContext<DockValue | null>(null);

export interface DockProps extends React.HTMLAttributes<HTMLElement> {
  /** What the dock is for, for screen readers. */
  label: string;
  /** The width of an open panel, in pixels. It gets narrower where there is less room. */
  panelWidth?: number;
}

/** A small bar of buttons that grows into a panel. A button with `data-dock-close` inside a panel closes it. */
export function Dock({
  label,
  panelWidth = 340,
  className,
  style,
  onKeyDown,
  onClick,
  children,
  ...props
}: DockProps) {
  const root = React.useRef<HTMLElement>(null);
  const row = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState<string>();
  const [rowWidth, setRowWidth] = React.useState(0);
  const [panelHeight, setPanelHeight] = React.useState(0);

  const toggle = React.useCallback((id: string) => {
    setActive((now) => (now === id ? undefined : id));
  }, []);

  const close = React.useCallback(() => {
    const panel = root.current?.querySelector("[data-dock-panel]:not([inert])");
    if (panel?.contains(document.activeElement)) {
      root.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
    }
    setActive(undefined);
  }, []);

  React.useLayoutEffect(() => {
    const bar = row.current;
    if (!bar) return;
    const panel = active ? document.getElementById(active) : null;
    const measure = () => {
      setRowWidth(bar.offsetWidth);
      if (panel) setPanelHeight(panel.offsetHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    if (panel) observer.observe(panel);
    return () => observer.disconnect();
  }, [active]);

  React.useEffect(() => {
    if (!active) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setActive(undefined);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [active]);

  const value = React.useMemo(() => ({ active, toggle }), [active, toggle]);

  return (
    <nav
      ref={root}
      aria-label={label}
      className={cn("@container pointer-events-none relative h-14 w-full", className)}
      style={{ "--panel": `min(${panelWidth}px, 100cqw)`, ...style } as React.CSSProperties}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== "Escape" || !active) return;
        event.stopPropagation();
        close();
      }}
      onClick={(event) => {
        onClick?.(event);
        if ((event.target as Element).closest("[data-dock-close]")) close();
      }}
      {...props}
    >
      <div className="absolute inset-x-0 bottom-0 flex justify-center">
        <div
          data-open={active ? "" : undefined}
          className="ui-card pointer-events-auto relative flex max-w-full items-end justify-center overflow-hidden rounded-[28px] border border-border bg-card text-card-foreground shadow-lg transition-[width,height] duration-400 ease-[cubic-bezier(0.3,1.2,0.4,1)] motion-reduce:transition-none"
          style={{
            boxSizing: "border-box",
            width: active ? "var(--panel)" : rowWidth ? rowWidth + 2 : undefined,
            height: active ? panelHeight + 56 : 56,
          }}
        >
          <div ref={row} className="flex h-[54px] w-max shrink-0 items-center gap-1 px-1.5">
            <DockContext.Provider value={value}>{children}</DockContext.Provider>
          </div>
        </div>
      </div>
    </nav>
  );
}

export interface DockItemProps {
  /** The name of the button and the heading of its panel. */
  label: string;
  /** An icon, about 20 pixels. */
  icon: React.ReactNode;
  /** Makes it a link instead of a button with a panel. */
  href?: string;
  /** Marks the link to the page people are on. */
  current?: boolean;
  className?: string;
  /** What the panel shows. */
  children?: React.ReactNode;
}

const BUTTON =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-expanded:bg-foreground aria-expanded:text-background aria-[current=page]:bg-muted aria-[current=page]:text-foreground [&_svg]:size-5";

/** One button of the dock, with the panel it opens. */
export function DockItem({ label, icon, href, current, className, children }: DockItemProps) {
  const id = React.useId();
  const dock = React.useContext(DockContext);
  const open = dock?.active === id;

  if (href) {
    return (
      <a
        href={href}
        aria-label={label}
        title={label}
        aria-current={current ? "page" : undefined}
        className={BUTTON}
      >
        {icon}
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={id}
        className={BUTTON}
        onClick={() => dock?.toggle(id)}
      >
        {icon}
      </button>
      <section
        id={id}
        data-dock-panel=""
        aria-label={label}
        inert={!open}
        className={cn(
          "absolute bottom-[54px] left-1/2 max-h-[60dvh] w-(--panel) -translate-x-1/2 overflow-y-auto p-5 pb-3 transition-[opacity,translate,visibility] duration-250 motion-reduce:transition-none",
          open ? "visible opacity-100 delay-100" : "invisible translate-y-3 opacity-0",
          className,
        )}
      >
        <p aria-hidden className="mb-3 text-sm font-semibold">
          {label}
        </p>
        {children}
      </section>
    </>
  );
}
