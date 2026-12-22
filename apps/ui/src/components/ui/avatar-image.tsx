"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Covers the fallback once it has loaded, and leaves it in view if it can't. */
const AvatarImage = React.forwardRef<HTMLImageElement, React.ImgHTMLAttributes<HTMLImageElement>>(
  ({ className, alt = "", src, onLoad, onError, ...props }, ref) => {
    const image = React.useRef<HTMLImageElement | null>(null);
    const [state, setState] = React.useState("loading");

    // biome-ignore lint/correctness/useExhaustiveDependencies: a new address is a new picture
    React.useEffect(() => {
      const { complete, naturalWidth } = image.current ?? {};
      setState(!complete ? "loading" : naturalWidth ? "loaded" : "failed");
    }, [src]);

    return (
      <img
        ref={(element) => {
          image.current = element;
          if (typeof ref === "function") ref(element);
          else if (ref) ref.current = element;
        }}
        src={src}
        alt={alt}
        onLoad={(event) => {
          setState("loaded");
          onLoad?.(event);
        }}
        onError={(event) => {
          setState("failed");
          onError?.(event);
        }}
        className={cn(
          "absolute inset-0 z-1 size-full rounded-[inherit] object-cover",
          state === "loaded" && "bg-secondary",
          state === "failed" && "invisible",
          className,
        )}
        {...props}
      />
    );
  },
);
AvatarImage.displayName = "AvatarImage";

export { AvatarImage };
