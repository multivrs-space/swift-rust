import * as React from "react";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

/**
 * swift-rust ui · Card
 *
 * variant — default, outline, secondary, ghost
 * size    — sm, default, lg (padding scale; subcomponents read it via --card-p)
 * design  — a look from designs.css, such as glass or brutal
 */

export type CardVariant = "default" | "outline" | "secondary" | "ghost";
export type CardSize = "default" | "sm" | "lg";
export type CardDesign = Design;

const VARIANTS: Record<CardVariant, string> = {
  default: "ui-card border border-border bg-card text-card-foreground",
  outline: "ui-card border-2 border-border bg-transparent text-foreground",
  secondary: "ui-card border border-transparent bg-secondary text-secondary-foreground",
  ghost: "border border-transparent bg-transparent text-foreground",
};

const SIZES: Record<CardSize, string> = {
  sm: "[--card-p:1rem]",
  default: "[--card-p:1.5rem]",
  lg: "[--card-p:2rem]",
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  size?: CardSize;
  design?: CardDesign;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", size = "default", design, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col rounded-xl shadow-sm",
        VARIANTS[variant],
        SIZES[size],
        designClass(design),
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-1.5 p-(--card-p)", className)} {...props} />
  ),
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("text-lg font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
CardDescription.displayName = "CardDescription";

const CardAction = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("ml-auto self-start", className)} {...props} />
  ),
);
CardAction.displayName = "CardAction";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-(--card-p) pt-0", className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center p-(--card-p) pt-0", className)} {...props} />
  ),
);
CardFooter.displayName = "CardFooter";

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
