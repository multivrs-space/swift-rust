"use client";
import * as React from "react";

/**
 * Calls `onDismiss` when someone presses Escape, or presses or moves focus outside `ref`.
 * `byKeyboard` is true for Escape, so the caller can put focus back on its trigger.
 */
export function useDismiss(
  ref: React.RefObject<HTMLElement | null>,
  open: boolean,
  onDismiss: (byKeyboard: boolean) => void,
) {
  const latest = React.useRef(onDismiss);
  latest.current = onDismiss;

  React.useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (ref.current && !ref.current.contains(event.target as Node)) latest.current(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      latest.current(true);
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [ref, open]);
}
