import type * as React from "react";
import { cn } from "@/lib/utils";

export type MarkerVariant = "divider" | "note" | "status";

export interface MarkerProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * "divider" draws a line either side, for dates and "new messages".
   * "note" is a quiet line, for things like "Ana joined".
   * "status" is announced to screen readers when it changes.
   */
  variant?: MarkerVariant;
  icon?: React.ReactNode;
  /** Shows that work is still going on. */
  busy?: boolean;
}

export function Marker({
  variant = "note",
  icon,
  busy = false,
  className,
  children,
  ...props
}: MarkerProps) {
  return (
    <div
      role={variant === "status" ? "status" : undefined}
      aria-busy={variant === "status" ? busy : undefined}
      className={cn(
        "flex w-full items-center gap-2 text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_svg]:size-3.5 [&_svg]:shrink-0",
        variant === "divider" &&
          "gap-3 font-medium before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border",
        variant === "note" && "justify-center text-center",
        className,
      )}
      {...props}
    >
      {busy ? (
        <span aria-hidden className="flex gap-0.5">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="size-1 rounded-full bg-current motion-safe:animate-pulse"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
      ) : (
        icon
      )}
      <span>{children}</span>
    </div>
  );
}
