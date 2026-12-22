"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ScratchOff } from "@/components/ui/scratch-off";

const NUMBERS = [7, 12, 23, 31, 38, 45];

/** Another card: Change the `key` to cover it again. `coverClassName` picks the colour of the foil, and `onReveal` tells you when it is off. */
export function AnotherCard() {
  const [turn, setTurn] = React.useState(0);
  const [seen, setSeen] = React.useState(false);
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-5">
      <ScratchOff
        key={turn}
        label="Your lucky number"
        coverClassName="bg-amber-400 text-amber-950"
        onReveal={() => setSeen(true)}
      >
        <p className="grid h-40 place-items-center text-7xl font-semibold tabular-nums">
          {NUMBERS[turn % NUMBERS.length]}
        </p>
      </ScratchOff>
      <Button
        disabled={!seen}
        onClick={() => {
          setTurn(turn + 1);
          setSeen(false);
        }}
      >
        Another card
      </Button>
    </div>
  );
}

/** A picture on top: Pass an image as the `cover`. The one below shows through where you rub. */
export function PictureOnTop() {
  return (
    <ScratchOff
      label="Rub away the first photo"
      cover="/images/towers.jpg"
      coin={64}
      className="max-w-md"
    >
      <img src="/images/skyscrapers.jpg" alt="Skyscrapers" className="h-72 w-full object-cover" />
    </ScratchOff>
  );
}
