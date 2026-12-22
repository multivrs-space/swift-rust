import * as React from "react";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

/**
 * swift-rust ui · Button
 *
 * Three independent dimensions (Tailwind v4):
 *   variant — what the button means (default, outline, secondary, ghost, destructive, link)
 *   size    — how big it is (default, xs, sm, md, lg, icon, icon-xs, icon-sm, icon-md, icon-lg)
 *   design  — how it looks (flat, soft, 3d, glass, neo, brutal, gradient)
 *
 * `design` is the "style" dimension — the prop is named `design` because React
 * reserves `style` for inline styles.
 */

export type ButtonVariant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
export type ButtonSize =
  | "default"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "icon"
  | "icon-xs"
  | "icon-sm"
  | "icon-md"
  | "icon-lg";
export type ButtonDesign = Design;

const VARIANTS: Record<ButtonVariant, string> = {
  default: "ui-solid bg-primary text-primary-foreground hover:bg-primary/90",
  destructive:
    "ui-solid [--ui-tone:var(--color-destructive)] [--ui-on-tone:var(--color-destructive-foreground)] bg-destructive text-destructive-foreground hover:bg-destructive/90",
  outline: "ui-control border border-input bg-background text-foreground hover:bg-secondary",
  secondary: "ui-control bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "ui-row rounded-(--d-radius,var(--radius-lg)) text-foreground hover:bg-secondary",
  link: "text-primary underline-offset-4 hover:underline",
};

const SIZES: Record<ButtonSize, string> = {
  default: "h-9 px-4 text-sm",
  xs: "h-7 gap-1 rounded-md px-2.5 text-xs",
  sm: "h-8 gap-1.5 px-3 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-6 text-sm",
  icon: "size-9",
  "icon-xs": "size-7 rounded-md",
  "icon-sm": "size-8",
  "icon-md": "size-9",
  "icon-lg": "size-10",
};

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  design?: ButtonDesign;
}

export function buttonVariants({
  variant = "default",
  size = "default",
  design,
  className,
}: ButtonStyleProps & { className?: string } = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-all",
    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    VARIANTS[variant],
    SIZES[size],
    designClass(design),
    className,
  );
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleProps {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", design, asChild, ...props }, ref) => {
    const classes = buttonVariants({ variant, size, design, className });
    if (asChild && React.isValidElement(props.children)) {
      const child = props.children as React.ReactElement<{ className?: string }>;
      return React.cloneElement(child, {
        className: cn(classes, child.props.className),
      });
    }
    return <button ref={ref} className={classes} {...props} />;
  },
);
Button.displayName = "Button";
