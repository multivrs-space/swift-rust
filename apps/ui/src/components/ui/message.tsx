import type * as React from "react";
import { cn } from "@/lib/utils";

export interface MessageProps extends React.HTMLAttributes<HTMLElement> {
  /** "end" is for the reader's own messages. */
  side?: "start" | "end";
  author: string;
  /** Hide the name on screen, for example in a two-person chat. Screen readers still get it. */
  hideAuthor?: boolean;
  /** Usually an `<Avatar>`. */
  avatar?: React.ReactNode;
  /** When it was sent, as text to show. */
  time?: string;
  /** Machine-readable time for `time`, such as an ISO date. */
  dateTime?: string;
  /** Buttons and other extras under the message. */
  footer?: React.ReactNode;
}

export function Message({
  side = "start",
  author,
  hideAuthor = false,
  avatar,
  time,
  dateTime,
  footer,
  className,
  children,
  ...props
}: MessageProps) {
  const end = side === "end";
  return (
    <article
      aria-label={`${author}${time ? `, ${time}` : ""}`}
      data-side={side}
      className={cn("flex w-full gap-3", end && "flex-row-reverse", className)}
      {...props}
    >
      {avatar ? <div className="shrink-0 pt-0.5">{avatar}</div> : null}
      <div className={cn("flex min-w-0 flex-1 flex-col gap-1", end && "items-end")}>
        {(!hideAuthor || time) && (
          <header className="flex items-baseline gap-2 text-xs text-muted-foreground">
            {!hideAuthor && <span className="font-medium text-foreground">{author}</span>}
            {time ? <time dateTime={dateTime}>{time}</time> : null}
          </header>
        )}
        <div className={cn("flex w-full flex-col gap-1", end && "items-end")}>{children}</div>
        {footer ? (
          <footer className="flex flex-wrap items-center gap-1 pt-0.5">{footer}</footer>
        ) : null}
      </div>
    </article>
  );
}

export function MessageList({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-6", className)} {...props} />;
}
