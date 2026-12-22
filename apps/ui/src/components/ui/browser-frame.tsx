"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface FrameValue {
  path: string;
  register: (path: string) => () => void;
}

const FrameContext = React.createContext<FrameValue | null>(null);

export interface BrowserFrameProps extends React.HTMLAttributes<HTMLElement> {
  /** The site's name in the address bar, such as `bakery.com`. */
  host: string;
  /** The page to start on. */
  defaultPath?: string;
  /** Called with the path of the new page. */
  onPathChange?: (path: string) => void;
  /** Height of the page area, in pixels. Longer pages scroll. */
  height?: number;
  /** Adds a button that shows the pages at phone width. */
  resizable?: boolean;
  /** Milliseconds between pages when it should move on by itself. It stops when someone uses it. */
  playEvery?: number;
}

const PHONE = 390;

/** A browser window with pages that people can click through. */
export function BrowserFrame({
  host,
  defaultPath = "/",
  onPathChange,
  height = 420,
  resizable = true,
  playEvery,
  className,
  children,
  ...props
}: BrowserFrameProps) {
  const root = React.useRef<HTMLElement>(null);
  const known = React.useRef<string[]>([]);
  const followed = React.useRef(false);
  const [{ entries, at }, setHistory] = React.useState({ entries: [defaultPath], at: 0 });
  const [phone, setPhone] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const path = entries[at] ?? defaultPath;

  const register = React.useCallback((page: string) => {
    known.current.push(page);
    return () => {
      known.current = known.current.filter((other) => other !== page);
    };
  }, []);

  const open = (next: string) => {
    if (next === path) return;
    setHistory({ entries: [...entries.slice(0, at + 1), next], at: at + 1 });
    onPathChange?.(next);
  };

  const travel = (by: number) => {
    const next = entries[at + by];
    if (next === undefined) return;
    setTouched(true);
    setHistory({ entries, at: at + by });
    onPathChange?.(next);
  };

  const follow = (event: React.MouseEvent) => {
    setTouched(true);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest?.("a[href]");
    const next = link?.getAttribute("href");
    if (!next || !known.current.includes(next)) return;
    event.preventDefault();
    event.stopPropagation();
    followed.current = true;
    open(next);
  };

  // The link that was pressed is on a page that has closed, so focus moves to the open one.
  // biome-ignore lint/correctness/useExhaustiveDependencies: it runs once for each new page
  React.useEffect(() => {
    if (!followed.current) return;
    followed.current = false;
    const page = root.current?.querySelector<HTMLElement>("article:not([inert])");
    page?.focus({ preventScroll: true });
  }, [path]);

  React.useEffect(() => {
    if (!root.current || !playEvery) return;
    const watcher = new IntersectionObserver(([entry]) =>
      setVisible(entry?.isIntersecting ?? false),
    );
    watcher.observe(root.current);
    return () => watcher.disconnect();
  }, [playEvery]);

  const latest = React.useRef(open);
  latest.current = open;
  React.useEffect(() => {
    if (!playEvery || touched || !visible) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      const pages = known.current;
      const next = pages[(pages.indexOf(path) + 1) % pages.length];
      if (next) latest.current(next);
    }, playEvery);
    return () => clearTimeout(timer);
  }, [playEvery, touched, visible, path]);

  const value = React.useMemo(() => ({ path, register }), [path, register]);

  return (
    <section
      ref={root}
      aria-label={host}
      className={cn(
        "ui-card w-full overflow-hidden rounded-2xl border border-border bg-muted text-left text-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-1 p-2 text-muted-foreground">
        <IconButton label="Back" disabled={at === 0} onClick={() => travel(-1)}>
          <path d="m15 6-6 6 6 6" />
        </IconButton>
        <IconButton label="Forward" disabled={at === entries.length - 1} onClick={() => travel(1)}>
          <path d="m9 6 6 6-6 6" />
        </IconButton>
        <p
          aria-live={playEvery && !touched ? "off" : "polite"}
          className="mx-1 min-w-0 flex-1 truncate rounded-lg bg-foreground/[0.06] px-3 py-1.5 text-[0.8125rem] leading-5"
        >
          {host}
          <span className="text-foreground">{path === "/" ? "" : path}</span>
        </p>
        {resizable && (
          <span className="max-sm:hidden">
            <IconButton
              label="Phone width"
              pressed={phone}
              onClick={() => {
                setTouched(true);
                setPhone(!phone);
              }}
            >
              <rect x="7" y="3" width="10" height="18" rx="2.5" />
              <path d="M11 18h2" />
            </IconButton>
          </span>
        )}
      </div>

      <div
        onClickCapture={follow}
        onFocusCapture={() => setTouched(true)}
        className="relative mx-auto overflow-hidden bg-background transition-[max-width] duration-500 ease-out motion-reduce:transition-none"
        style={{ height, maxWidth: phone ? PHONE : "100%" }}
      >
        <FrameContext.Provider value={value}>{children}</FrameContext.Provider>
      </div>
    </section>
  );
}

export interface BrowserPageProps extends React.HTMLAttributes<HTMLElement> {
  /** The address that opens this page, such as `/menu`. Links inside the frame use the same one. */
  path: string;
}

/** One page of the site. */
export function BrowserPage({ path, className, children, ...props }: BrowserPageProps) {
  const frame = React.useContext(FrameContext);
  const register = frame?.register;
  const current = frame?.path === path;

  React.useEffect(() => register?.(path), [register, path]);

  return (
    <article
      aria-label={path}
      inert={!current}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a page that scrolls has to be reachable by keyboard
      tabIndex={0}
      className={cn(
        "@container absolute inset-0 overflow-y-auto overscroll-contain transition-[opacity,translate] duration-300 ease-out focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        !current &&
          "invisible translate-y-2 opacity-0 transition-[opacity,translate,visibility] duration-150",
        className,
      )}
      {...props}
    >
      {children}
    </article>
  );
}

function IconButton({
  label,
  disabled = false,
  pressed,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      aria-pressed={pressed}
      onClick={disabled ? undefined : onClick}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-disabled:cursor-default aria-disabled:opacity-35 aria-pressed:bg-foreground/10 aria-pressed:text-foreground"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}
