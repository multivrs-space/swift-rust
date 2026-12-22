"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { WordFlock } from "@/components/ui/word-flock";

const PLACES = ["Rooftop", "Harbor", "Old oak", "Wires"];

/** Words that change: When the text changes, the whole flock flies over and settles as the new words. */
export function WordsThatChange() {
  const [place, setPlace] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-10 py-10 text-center">
      <p role="status">
        <WordFlock className="text-6xl leading-tight font-bold tracking-tight sm:text-8xl">
          {PLACES[place] ?? ""}
        </WordFlock>
      </p>
      <Button variant="outline" onClick={() => setPlace((place + 1) % PLACES.length)}>
        Next place
      </Button>
    </div>
  );
}

/** Calm until scared: With `idle={0}` the birds stay until someone comes close. `--flock-flight` sets their color in the air. */
export function CalmUntilScared() {
  return (
    <WordFlock
      idle={0}
      reach={100}
      className="py-10 text-6xl leading-tight font-bold tracking-tight [--flock-flight:#0ea5e9] sm:text-8xl"
    >
      Quiet
    </WordFlock>
  );
}
