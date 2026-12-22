"use client";
import * as React from "react";
import type { Design } from "@/components/ui/design";
import { DESIGN_LIST, stageClass } from "@/lib/designs";

/**
 * Puts every stage inside `scope` in one design, or back in the one it came with. Links inside a
 * stage are only for show, so they don't go anywhere.
 */
export function StyleSwitcher({ scope, mixed = false }: { scope: string; mixed?: boolean }) {
  const [picked, setPicked] = React.useState<Design | "mixed">(mixed ? "mixed" : "flat");

  React.useEffect(() => {
    const stay = (event: MouseEvent) => {
      if ((event.target as Element).closest?.("[data-stage] a[href]")) event.preventDefault();
    };
    document.addEventListener("click", stay, true);
    return () => document.removeEventListener("click", stay, true);
  }, []);

  const pick = (next: Design | "mixed") => {
    setPicked(next);
    for (const stage of document.querySelectorAll<HTMLElement>(`${scope} [data-stage]`)) {
      const design = next === "mixed" ? (stage.dataset.stage as Design) : next;
      stage.className = `${stageClass(design)} ${stage.dataset.layout}`;
    }
    window.dispatchEvent(new CustomEvent("pick-design", { detail: next }));
  };

  const options = [...(mixed ? [{ id: "mixed" as const, name: "Mixed" }] : []), ...DESIGN_LIST];
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset brings form styling this row does not want
    <div
      role="group"
      aria-label="Style"
      className="docs-sidebar-scroll flex gap-1 overflow-x-auto rounded-2xl bg-surface p-1.5"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={picked === option.id}
          onClick={() => pick(option.id)}
          className="flex h-9 shrink-0 items-center gap-2 rounded-xl px-2 text-sm text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-surface-2 aria-pressed:text-fg"
        >
          {option.id !== "mixed" && (
            <span
              aria-hidden
              className={`${stageClass(option.id)} grid size-5 place-items-center overflow-hidden rounded-md`}
            >
              <span className="ui-solid ui-shape size-2.5 rounded-[3px] bg-primary" />
            </span>
          )}
          {option.name}
        </button>
      ))}
    </div>
  );
}
