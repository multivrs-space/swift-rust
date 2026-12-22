"use client";

import * as React from "react";
import { BadSignal } from "@/components/ui/bad-signal";
import { Button } from "@/components/ui/button";

const SHOWS = ["Night weather", "Old westerns", "Cooking with Ada", "Test card"];

/** Words that change: When the text changes, the picture rolls to the new words. Here each press shows the next program. */
export function WordsThatChange() {
  const [show, setShow] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p role="status">
        <BadSignal className="text-4xl font-semibold tracking-tight">{SHOWS[show] ?? ""}</BadSignal>
      </p>
      <Button variant="outline" onClick={() => setShow((show + 1) % SHOWS.length)}>
        Next program
      </Button>
    </div>
  );
}

/** Your own colors: `--signal-a` and `--signal-b` color the two edges. A higher `idle` makes the signal worse by itself. */
export function YourOwnColors() {
  return (
    <BadSignal
      idle={1}
      className="text-5xl font-semibold tracking-tight [--signal-a:#84cc16] [--signal-b:#c026d3]"
    >
      Please stand by
    </BadSignal>
  );
}

/** Steady until touched: With `idle={0}` the words stand still, and only break up around the pointer. */
export function SteadyUntilTouched() {
  return (
    <BadSignal idle={0} strength={1.3} className="text-5xl font-semibold tracking-tight">
      Do not adjust
    </BadSignal>
  );
}
