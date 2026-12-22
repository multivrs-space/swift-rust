"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { GoldenSeams } from "@/components/ui/golden-seams";

const POTS = ["Teacup", "Vase", "Bowl"];

/** Words that change: When the text changes, the words break and come back together as the new ones. */
export function WordsThatChange() {
  const [pot, setPot] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-8 py-6">
      <GoldenSeams className="text-7xl leading-none font-black">
        {POTS[pot % POTS.length] ?? ""}
      </GoldenSeams>
      <Button variant="outline" onClick={() => setPot((now) => now + 1)}>
        Next pot
      </Button>
    </div>
  );
}

/** Silver that stays: `--gold` sets the metal, and a high `keep` lets the seams collect. With `idle={0}` the letters only crack when someone touches them. */
export function SilverThatStays() {
  return (
    <GoldenSeams
      idle={0}
      keep={60}
      className="text-5xl leading-none font-black text-teal-700 sm:text-7xl [--gold:#d5dbe3] dark:text-teal-500"
    >
      Handmade
    </GoldenSeams>
  );
}
