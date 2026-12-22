"use client";
import * as React from "react";
import { CodeBlock } from "@/components/ui/code-block";
import type { Design } from "@/components/ui/design";
import { withDesign } from "@/lib/with-design";

const SHORT = 18;

/** An example's code, rewritten for the style picked at the top of the page. */
export function ExampleCode({ code }: { code: string }) {
  const [design, setDesign] = React.useState<Design>("flat");
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onPick = (event: Event) => setDesign((event as CustomEvent<Design>).detail);
    window.addEventListener("pick-design", onPick);
    return () => window.removeEventListener("pick-design", onPick);
  }, []);

  const shown = withDesign(code, design);
  const length = shown.code.trimEnd().split("\n").length;
  const long = length > SHORT + 4;

  return (
    <div className="relative">
      <div
        className={
          long && !open
            ? "max-h-[27rem] overflow-hidden rounded-2xl [mask-image:linear-gradient(#000_70%,transparent)]"
            : undefined
        }
        inert={long && !open}
      >
        <CodeBlock code={shown.code} language="tsx" highlight={shown.lines} />
      </div>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`rounded-lg bg-surface-2 px-3 py-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent ${
            open ? "mt-2" : "absolute bottom-4 left-1/2 -translate-x-1/2"
          }`}
        >
          {open ? "Show less" : `Show all ${length} lines`}
        </button>
      )}
    </div>
  );
}
