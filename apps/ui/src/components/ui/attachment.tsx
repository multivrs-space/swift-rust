import type * as React from "react";
import { cn } from "@/lib/utils";

export type AttachmentStatus = "ready" | "uploading" | "failed";

export interface AttachmentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  name: string;
  /** A short second line, such as "PDF, 2.4 MB". */
  detail?: string;
  /** Address of a small image to show in place of the file type. */
  preview?: string;
  /** Makes the name a link to the file. */
  href?: string;
  status?: AttachmentStatus;
  /** Upload progress from 0 to 100. */
  progress?: number;
  /** Replaces the detail when the status is "failed". */
  error?: string;
  /** Buttons at the end, such as remove or retry. */
  actions?: React.ReactNode;
}

function extension(name: string) {
  const match = /\.([a-z0-9]{1,4})$/i.exec(name);
  return match?.[1]?.toUpperCase() ?? "FILE";
}

export function Attachment({
  name,
  detail,
  preview,
  href,
  status = "ready",
  progress,
  error = "Upload failed",
  actions,
  className,
  ...props
}: AttachmentProps) {
  const failed = status === "failed";
  const uploading = status === "uploading";
  return (
    <div
      data-status={status}
      className={cn(
        "ui-card relative flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-xl border bg-card p-2 pr-3 text-card-foreground",
        failed ? "border-destructive/50" : "border-border",
        className,
      )}
      {...props}
    >
      {preview ? (
        <img
          src={preview}
          alt=""
          className={cn("size-11 shrink-0 rounded-lg object-cover", uploading && "opacity-50")}
        />
      ) : (
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-end rounded-lg bg-muted p-1.5 font-mono text-[0.625rem] font-semibold leading-none text-muted-foreground"
        >
          {extension(name)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        {href ? (
          <a
            href={href}
            className="block truncate rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {name}
          </a>
        ) : (
          <p className="truncate text-sm font-medium">{name}</p>
        )}
        <p
          className={cn("truncate text-xs", failed ? "text-destructive" : "text-muted-foreground")}
        >
          {failed
            ? error
            : uploading
              ? `Uploading${progress === undefined ? "…" : ` ${progress}%`}`
              : detail}
        </p>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
      {uploading && (
        <div
          role="progressbar"
          aria-label={`Uploading ${name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="ui-track absolute inset-x-0 bottom-0 h-0.5 bg-muted"
        >
          <div
            className={cn(
              "ui-fill h-full bg-primary transition-[width] duration-300",
              progress === undefined && "w-1/3 motion-safe:animate-pulse",
            )}
            style={progress === undefined ? undefined : { width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export function AttachmentList({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-wrap gap-2", className)} {...props} />;
}
