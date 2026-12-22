"use client";
import * as React from "react";
import { usePathname } from "swift-rust/router";
import { type Design, designClass } from "@/components/ui/design";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

export interface NavbarLink {
  label: string;
  href: string;
  /** Shown under the label inside a menu. */
  description?: string;
  /** Turns the link into a menu of these links. */
  items?: Omit<NavbarLink, "items">[];
}

export type NavbarLayout = "bar" | "centered" | "floating" | "segmented" | "underline";

export interface NavbarProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The links, in order. One with `items` becomes a menu. */
  links: NavbarLink[];
  /** Your name or logo. Put it in a link to your home page. */
  brand?: React.ReactNode;
  /** What sits at the end, such as a sign-in button. */
  actions?: React.ReactNode;
  /** How it is arranged. */
  layout?: NavbarLayout;
  /** Keeps it at the top while the page scrolls. */
  sticky?: boolean;
  design?: Design;
  /** The address to mark as current. Leave out to use the page's own. */
  current?: string;
}

const BARS: Record<NavbarLayout, string> = {
  bar: "ui-card ui-shape border-b border-border bg-background px-4",
  centered: "ui-card ui-shape border-b border-border bg-background px-4",
  floating:
    "ui-card mx-auto w-[calc(100%-1.5rem)] max-w-4xl rounded-2xl border border-border bg-background/85 pl-4 pr-2 shadow-lg backdrop-blur-md",
  segmented: "px-4",
  underline: "ui-card ui-shape border-b border-border bg-background px-4",
};

const LISTS: Record<NavbarLayout, string> = {
  bar: "ml-4 mr-auto gap-1",
  centered: "mx-auto gap-1",
  floating: "mx-auto gap-1",
  segmented: "ui-card mx-auto gap-0.5 rounded-full border border-border bg-muted p-1",
  underline: "ml-4 mr-auto gap-5 self-stretch",
};

const LINK =
  "inline-flex items-center gap-1 whitespace-nowrap text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50";

const LINKS: Record<NavbarLayout, string> = {
  bar: "ui-row h-8 rounded-md px-3 hover:bg-muted",
  centered: "ui-row h-8 rounded-md px-3 hover:bg-muted",
  floating: "ui-row h-8 rounded-full px-3 hover:bg-muted",
  segmented: "h-8 rounded-full px-4",
  underline:
    "relative h-full after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:after:scale-x-100 motion-reduce:after:transition-none",
};

const CURRENT: Record<NavbarLayout, string> = {
  bar: "ui-on bg-muted font-medium text-foreground",
  centered: "ui-on bg-muted font-medium text-foreground",
  floating: "ui-on bg-muted font-medium text-foreground",
  segmented: "ui-solid ui-shape bg-primary font-medium text-primary-foreground",
  underline: "font-medium text-foreground after:scale-x-100",
};

function matches(path: string, link: NavbarLink): boolean {
  if (link.items?.some((item) => matches(path, item))) return true;
  return link.href === "/" ? path === "/" : path === link.href || path.startsWith(`${link.href}/`);
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-3 transition-transform", open && "rotate-180")}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function NavbarMenu({
  link,
  path,
  className,
}: {
  link: NavbarLink;
  path: string;
  className: string;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLLIElement>(null);
  const id = React.useId();
  useDismiss(ref, open, () => setOpen(false));
  return (
    <li
      ref={ref}
      className="relative flex items-center"
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={(event) => setOpen(event.detail === 0 ? !open : true)}
        className={className}
      >
        {link.label}
        <Chevron open={open} />
      </button>
      {open && (
        <div id={id} className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2">
          <ul className="ui-pop min-w-60 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
            {link.items?.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={path === item.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="ui-row block rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <span className="block font-medium">{item.label}</span>
                  {item.description && (
                    <span className="mt-0.5 block text-xs opacity-70">{item.description}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

/**
 * The bar at the top of a site. It measures its own width, not the window's, and folds the links
 * into a menu button when they stop fitting.
 */
export function Navbar({
  links,
  brand,
  actions,
  layout = "bar",
  sticky = false,
  design,
  current,
  className,
  ...props
}: NavbarProps) {
  const pathname = usePathname();
  const path = current ?? pathname;
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLElement>(null);
  const id = React.useId();
  useDismiss(ref, open, () => setOpen(false));

  return (
    <header
      ref={ref}
      className={cn(
        "@container relative z-40 w-full text-foreground",
        sticky && "sticky",
        sticky && (layout === "floating" ? "top-3" : "top-0"),
        designClass(design),
        className,
      )}
      {...props}
    >
      <div className={cn("relative flex h-14 items-center gap-2", BARS[layout])}>
        <div className="flex shrink-0 items-center text-sm font-semibold">{brand}</div>
        <nav aria-label="Main" className={cn("hidden items-center @2xl:flex", LISTS[layout])}>
          <ul
            className={cn("flex items-center", layout === "underline" ? "h-full gap-5" : "gap-1")}
          >
            {links.map((link) => {
              const active = matches(path, link);
              const classes = cn(
                LINK,
                LINKS[layout],
                active ? CURRENT[layout] : "text-muted-foreground hover:text-foreground",
              );
              return link.items ? (
                <NavbarMenu key={link.label} link={link} path={path} className={classes} />
              ) : (
                <li key={link.label} className="flex h-full items-center">
                  <a
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={classes}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 @2xl:ml-0">{actions}</div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className="ui-row inline-flex size-9 items-center justify-center rounded-lg hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50 @2xl:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h16"} />
          </svg>
        </button>
      </div>
      {open && (
        <nav
          id={id}
          aria-label="Main"
          className="ui-pop absolute inset-x-3 top-full z-50 mt-2 max-h-[70dvh] overflow-y-auto rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-xl @2xl:hidden"
        >
          <ul className="grid gap-0.5">
            {links
              .flatMap((link) => link.items ?? [link])
              .map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={path === link.href ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "ui-row flex min-h-11 items-center rounded-lg px-3 text-base hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
                      path === link.href && "ui-on bg-muted font-medium",
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
