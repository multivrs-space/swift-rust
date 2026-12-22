"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { JellyLetters } from "@/components/ui/jelly-letters";

const FLAVORS = [
  { name: "Cherry", colors: ["#f43f5e"] },
  { name: "Lime", colors: ["#65c81e"] },
  { name: "Blueberry", colors: ["#6366f1"] },
];

/** Change the flavor: When the words change, the letters sink down and the new ones pop up. `colors` can be one color for all the letters. */
export function ChangeTheFlavor() {
  const [turn, setTurn] = React.useState(0);
  const flavor = FLAVORS[turn % FLAVORS.length];
  return (
    <div className="flex flex-col items-center gap-10 py-8">
      <JellyLetters colors={flavor?.colors} className="text-6xl leading-none font-black">
        {flavor?.name ?? ""}
      </JellyLetters>
      <Button variant="outline" onClick={() => setTurn((now) => now + 1)}>
        Next flavor
      </Button>
    </div>
  );
}

/** Firm and still: With `idle={0}` the letters wait until someone touches them, and a low `softness` makes them firm. */
export function FirmAndStill() {
  return (
    <JellyLetters
      idle={0}
      softness={0.1}
      colors={["#0ea5e9", "#14b8a6"]}
      className="text-6xl leading-none font-black"
    >
      Poke me
    </JellyLetters>
  );
}
