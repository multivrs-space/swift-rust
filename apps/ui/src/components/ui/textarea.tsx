import * as React from "react";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

export type TextareaVariant = "default" | "outline" | "secondary" | "ghost" | "destructive";
export type TextareaDesign = Design;

const VARIANTS: Record<TextareaVariant, string> = {
  default: "ui-field border border-input bg-background",
  outline: "ui-field border-2 border-input bg-transparent",
  secondary: "ui-field border border-transparent bg-secondary",
  ghost: "border border-transparent bg-transparent hover:bg-secondary/50",
  destructive:
    "ui-field border border-destructive text-destructive placeholder:text-destructive/60 focus-visible:ring-destructive/40",
};

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: TextareaVariant;
  design?: TextareaDesign;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, variant = "default", design, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-20 w-full rounded-lg px-3 py-2 text-sm text-foreground transition-[color,box-shadow,background-color]",
        "placeholder:text-muted-foreground",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        designClass(design),
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
