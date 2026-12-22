"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface MessageScrollerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Names the conversation for screen readers. */
  label?: string;
  /** Text of the button that returns to the newest message. */
  jumpLabel?: string;
  /** Called when the reader nears the top. Use it to load earlier messages. */
  onReachTop?: () => void;
}

const NEAR = 48;

/**
 * Follows new messages while the reader is at the bottom, and stays put once they
 * scroll up. Messages added at the top don't move what they are reading.
 */
export function MessageScroller({
  label = "Conversation",
  jumpLabel = "Latest messages",
  onReachTop,
  className,
  children,
  ...props
}: MessageScrollerProps) {
  const view = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const following = React.useRef(true);
  const anchor = React.useRef<{ element: Element; top: number } | null>(null);
  const atTop = React.useRef(false);
  const [showJump, setShowJump] = React.useState(false);

  const toEnd = React.useCallback((behavior: ScrollBehavior = "instant") => {
    const element = view.current;
    element?.scrollTo({ top: element.scrollHeight, behavior });
  }, []);

  const remember = React.useCallback(() => {
    const box = view.current?.getBoundingClientRect();
    if (!box) return;
    const element = Array.from(content.current?.children ?? []).find(
      (child) => child.getBoundingClientRect().bottom > box.top,
    );
    anchor.current = element
      ? { element, top: element.getBoundingClientRect().top - box.top }
      : null;
  }, []);

  React.useEffect(() => {
    const element = view.current;
    const list = content.current;
    if (!element || !list) return;
    toEnd();
    const observer = new ResizeObserver(() => {
      if (following.current) return toEnd();
      const saved = anchor.current;
      if (!saved?.element.isConnected) return;
      const top = saved.element.getBoundingClientRect().top - element.getBoundingClientRect().top;
      element.scrollTop += top - saved.top;
    });
    observer.observe(list);
    observer.observe(element);
    return () => observer.disconnect();
  }, [toEnd]);

  const onScroll = () => {
    const element = view.current;
    if (!element) return;
    const left = element.scrollHeight - element.scrollTop - element.clientHeight;
    following.current = left < NEAR;
    setShowJump(left >= NEAR);
    remember();
    const top = element.scrollTop < NEAR;
    if (top && !atTop.current && !following.current) onReachTop?.();
    atTop.current = top;
  };

  const jump = () => {
    following.current = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    toEnd(still ? "instant" : "smooth");
    view.current?.focus({ preventScroll: true });
  };

  return (
    <div className={cn("relative flex min-h-0 flex-col", className)} {...props}>
      <div
        ref={view}
        role="log"
        aria-label={label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area must be reachable by keyboard
        tabIndex={0}
        onScroll={onScroll}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[inherit] [overflow-anchor:none] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50"
      >
        <div ref={content} className="flex flex-col gap-6 p-4">
          {children}
        </div>
      </div>
      {showJump && (
        <button
          type="button"
          onClick={jump}
          className="ui-control ui-shape absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-popover px-3 text-xs font-medium text-popover-foreground shadow-md hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <path d="M12 5v14M6 13l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {jumpLabel}
        </button>
      )}
    </div>
  );
}
