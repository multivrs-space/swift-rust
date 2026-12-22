import * as React from "react";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

/**
 * swift-rust ui · Input
 *
 * variant — default, outline, secondary, ghost, destructive
 * size    — xs, sm, default, md, lg   (the native `size` attribute is dropped)
 * design  — a look from designs.css, such as glass or brutal
 */

export type InputVariant = "default" | "outline" | "secondary" | "ghost" | "destructive";
export type InputSize = "default" | "xs" | "sm" | "md" | "lg";
export type InputDesign = Design;

const VARIANTS: Record<InputVariant, string> = {
  default: "ui-field border border-input bg-background",
  outline: "ui-field border-2 border-input bg-transparent",
  secondary: "ui-field border border-transparent bg-secondary",
  ghost: "border border-transparent bg-transparent hover:bg-secondary/50",
  destructive:
    "ui-field border border-destructive text-destructive placeholder:text-destructive/60 focus-visible:ring-destructive/40",
};

const SIZES: Record<InputSize, string> = {
  default: "h-9 px-3 py-1 text-sm",
  xs: "h-7 rounded-md px-2 text-xs",
  sm: "h-8 px-2.5 text-xs",
  md: "h-9 px-3 py-1 text-sm",
  lg: "h-10 px-4 text-base",
};

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  variant?: InputVariant;
  size?: InputSize;
  design?: InputDesign;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", variant = "default", size = "default", design, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex w-full min-w-0 rounded-lg text-foreground transition-[color,box-shadow,background-color]",
        "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        VARIANTS[variant],
        SIZES[size],
        designClass(design),
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
