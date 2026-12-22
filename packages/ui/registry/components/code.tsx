import type * as React from "react";
import { cn } from "@/lib/utils";

export function Code({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <code
      className={cn(
        "rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function Pre({ className, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return (
    <pre
      className={cn(
        "ui-card overflow-x-auto rounded-2xl bg-muted p-5 font-mono text-[0.85em] text-foreground",
        className,
      )}
      {...props}
    />
  );
}
