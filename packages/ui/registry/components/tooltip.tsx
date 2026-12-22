"use client";
import * as React from "react";

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <TooltipLayer />
    </>
  );
}

function TooltipLayer() {
  const [tip, setTip] = React.useState<{ label: string; x: number; y: number } | null>(null);
  const id = React.useId();

  React.useEffect(() => {
    let target: HTMLElement | null = null;
    const hide = () => {
      target?.removeAttribute("aria-describedby");
      target = null;
      setTip(null);
    };
    const show = (event: Event) => {
      const next = (event.target as HTMLElement).closest<HTMLElement>("[data-tooltip]");
      if (next === target) return;
      hide();
      const label = next?.dataset.tooltip;
      if (!next || !label) return;
      if (event.type === "focusin" && !next.matches(":focus-visible")) return;
      target = next;
      next.setAttribute("aria-describedby", id);
      const box = next.getBoundingClientRect();
      setTip({ label, x: box.left + box.width / 2, y: box.top });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("mouseover", show);
    document.addEventListener("focusin", show);
    document.addEventListener("focusout", hide);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("mouseover", show);
      document.removeEventListener("focusin", show);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", hide, true);
    };
  }, [id]);

  if (!tip) return null;
  return (
    <div
      id={id}
      role="tooltip"
      className="ui-solid pointer-events-none fixed z-50 w-max max-w-64 -translate-x-1/2 -translate-y-full rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground shadow-md"
      style={{ left: tip.x, top: tip.y - 6 }}
    >
      {tip.label}
    </div>
  );
}

export function Tooltip({ children, label }: { children: React.ReactElement; label: string }) {
  return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
    "data-tooltip": label,
  });
}
