"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { DotField } from "@/components/ui/dot-field";

/** Falling drops: Rings spread from where each drop lands. Press anywhere to add your own. */
export function Drops() {
  return <DotField pattern="drops" className="h-72 w-full bg-background text-foreground" />;
}

/** A tide in two colours: `crestColor` colours the top of each wave, and `color` the rest. */
export function Tide() {
  return (
    <DotField
      pattern="tide"
      gap={14}
      size={3.5}
      color="#0f766e"
      crestColor="#fbbf24"
      className="h-72 w-full bg-[#04211f]"
    />
  );
}

/** Large and slow: A wide `gap`, a big `size` and a low `speed` make a calm background. */
export function Calm() {
  return (
    <DotField
      gap={34}
      size={8}
      speed={0.4}
      interactive={false}
      className="h-72 w-full bg-[#f4d9c6] text-[#b4431f]"
    />
  );
}

/** A pause button: Movement that never stops can distract. Let people hold it still. */
export function WithPause() {
  const [paused, setPaused] = React.useState(false);
  return (
    <DotField paused={paused} className="h-72 w-full bg-background text-foreground">
      <Button variant="secondary" onClick={() => setPaused(!paused)}>
        {paused ? "Play" : "Pause"}
      </Button>
    </DotField>
  );
}
