import * as React from "react";
import { AvatarImage } from "@/components/ui/avatar-image";
import { type Design, designClass } from "@/components/ui/design";
import { cn } from "@/lib/utils";

/**
 * swift-rust ui · Avatar
 *
 * size   — xs, sm, default, md, lg
 * design — a look from designs.css, such as glass or brutal
 */

export type AvatarSize = "default" | "xs" | "sm" | "md" | "lg";
export type AvatarDesign = Design;

const SIZES: Record<AvatarSize, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  default: "size-10 text-sm",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
};

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: AvatarSize;
  design?: AvatarDesign;
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, size = "default", design, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "ui-card ui-shape relative isolate flex shrink-0 rounded-full",
        SIZES[size],
        designClass(design),
        className,
      )}
      {...props}
    />
  ),
);
Avatar.displayName = "Avatar";

const AvatarFallback = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex size-full items-center justify-center rounded-[inherit] bg-secondary font-medium text-secondary-foreground",
        className,
      )}
      {...props}
    />
  ),
);
AvatarFallback.displayName = "AvatarFallback";

/** A dot or a small icon on the edge, such as whether someone is online. */
const AvatarBadge = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "absolute right-0 bottom-0 z-2 grid size-[30%] min-h-2 min-w-2 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-background [&_svg]:size-3/4",
        className,
      )}
      {...props}
    />
  ),
);
AvatarBadge.displayName = "AvatarBadge";

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shows this many, and counts the rest. */
  max?: number;
  /** The size of the count. Use the same one as the avatars. */
  size?: AvatarSize;
}

/** Overlaps avatars, with a ring that keeps them apart. */
const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ className, max, size, children, ...props }, ref) => {
    const all = React.Children.toArray(children);
    const shown = max && all.length > max ? all.slice(0, max) : all;
    const rest = all.length - shown.length;
    return (
      <div
        ref={ref}
        className={cn("flex -space-x-2 *:ring-2 *:ring-background", className)}
        {...props}
      >
        {shown}
        {rest > 0 && (
          <Avatar size={size}>
            <AvatarFallback>
              +{rest}
              <span className="sr-only"> more</span>
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    );
  },
);
AvatarGroup.displayName = "AvatarGroup";

export { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarImage };
