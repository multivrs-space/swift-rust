import type * as React from "react";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

/**
 * swift-rust ui · Alert
 *
 * variant — default, destructive, success, warning, info, outline, secondary
 * size    — sm, default, lg
 * design  — a look from designs.css, such as glass or brutal
 *
 * (`tone` is accepted as a deprecated alias of `variant`.)
 */

export type AlertVariant =
  | "default"
  | "destructive"
  | "success"
  | "warning"
  | "info"
  | "outline"
  | "secondary";
export type AlertSize = "default" | "sm" | "lg";
export type AlertDesign = Design;

const VARIANTS: Record<AlertVariant, string> = {
  default: "ui-card border-border bg-card text-card-foreground",
  destructive:
    "ui-card ui-tint [--ui-tone:var(--color-destructive)] border-destructive/30 bg-destructive/10 text-destructive [&_[data-alert-description]]:text-destructive/90",
  success:
    "ui-card ui-tint [--ui-tone:#10b981] border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 " +
    "[&_[data-alert-description]]:text-emerald-700/90 dark:[&_[data-alert-description]]:text-emerald-400/90",
  warning:
    "ui-card ui-tint [--ui-tone:#f59e0b] border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 " +
    "[&_[data-alert-description]]:text-amber-700/90 dark:[&_[data-alert-description]]:text-amber-400/90",
  info:
    "ui-card ui-tint [--ui-tone:#0ea5e9] border-sky-600/30 bg-sky-500/10 text-sky-700 dark:text-sky-400 " +
    "[&_[data-alert-description]]:text-sky-700/90 dark:[&_[data-alert-description]]:text-sky-400/90",
  outline: "ui-card border-2 border-border bg-transparent text-foreground",
  secondary: "ui-card border-transparent bg-secondary text-secondary-foreground",
};

const SIZES: Record<AlertSize, string> = {
  sm: "p-3 text-xs [&_[data-alert-title]]:text-sm",
  default: "p-4 text-sm",
  lg: "p-6 text-base",
};

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  /** @deprecated use `variant` */
  tone?: AlertVariant;
  size?: AlertSize;
  design?: AlertDesign;
}

export function Alert({
  className,
  variant,
  tone,
  size = "default",
  design,
  ...props
}: AlertProps) {
  const v = variant ?? tone ?? "default";
  return (
    <div
      role="alert"
      className={cn(
        "relative grid w-full grid-cols-[0_1fr] gap-y-0.5 rounded-lg border",
        "has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5",
        // Reserve room on the trailing edge when an AlertAction is present.
        "has-[[data-alert-action]]:pr-16",
        VARIANTS[v],
        SIZES[size],
        designClass(design),
        className,
      )}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5
      data-alert-title
      className={cn("col-start-2 mb-1 font-medium leading-none tracking-tight", className)}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <div
      data-alert-description
      className={cn("col-start-2 text-muted-foreground [&_p]:leading-relaxed", className)}
      {...props}
    />
  );
}

/** A trailing action (button, link, …) pinned to the top-right of the alert. */
export function AlertAction({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-alert-action className={cn("absolute right-3 top-3", className)} {...props} />;
}
