import type * as React from "react";
import { type ButtonStyleProps, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface LinkButtonProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    ButtonStyleProps {
  href: string;
  /** The arrow after the text. `auto` points up and out for other sites, and forward otherwise. */
  arrow?: "auto" | "forward" | "back" | "none";
  /** Opens a new tab. Leave out to do so only for other sites. */
  newTab?: boolean;
  /** Takes away the link and marks it as unavailable. */
  disabled?: boolean;
}

const ARROWS = {
  forward: "M5 12h14m-6-6 6 6-6 6",
  back: "M19 12H5m6 6-6-6 6-6",
  out: "M7 17 17 7M8 7h9v9",
};

const MOVES = {
  forward: "group-hover/link:translate-x-0.5 rtl:-scale-x-100",
  back: "group-hover/link:-translate-x-0.5 rtl:-scale-x-100",
  out: "group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5",
};

export function LinkButton({
  href,
  arrow = "none",
  newTab,
  disabled = false,
  variant,
  size,
  design,
  className,
  children,
  ...props
}: LinkButtonProps) {
  const elsewhere = /^(https?:)?\/\//.test(href);
  const opensTab = newTab ?? elsewhere;
  const kind = arrow === "auto" ? (elsewhere ? "out" : "forward") : arrow;
  const icon = kind !== "none" && (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-4 transition-transform motion-reduce:transition-none", MOVES[kind])}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={ARROWS[kind]} />
    </svg>
  );
  return (
    <a
      {...(disabled
        ? { "aria-disabled": true, role: "link" }
        : { href, ...(opensTab && { target: "_blank", rel: "noopener noreferrer" }) })}
      className={buttonVariants({
        variant,
        size,
        design,
        className: cn("group/link", disabled && "pointer-events-none opacity-50", className),
      })}
      {...props}
    >
      {kind === "back" && icon}
      {children}
      {kind !== "back" && icon}
      {opensTab && !disabled && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
