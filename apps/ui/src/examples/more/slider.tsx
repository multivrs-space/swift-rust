"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";

/** In steps: `min`, `max` and `step` are the same as on any range input. `aria-valuetext` lets a screen reader say the price in place of a bare number. */
export function Steps() {
  const [price, setPrice] = useState(60);
  return (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <div className="flex justify-between">
        <span>Up to</span>
        <output className="font-medium tabular-nums">€{price}</output>
      </div>
      <Slider
        aria-label="Highest price"
        aria-valuetext={`${price} euros`}
        min={20}
        max={200}
        step={20}
        value={price}
        onChange={(event) => setPrice(Number(event.target.value))}
      />
    </div>
  );
}

/** Turned off: Use `disabled` when the value is set somewhere else. */
export function Disabled() {
  return <Slider aria-label="Brightness, set automatically" defaultValue={70} disabled />;
}

/** With its value beside it: Keep the number in state and show it in an `output`. */
export function WithValue() {
  const [guests, setGuests] = useState(4);
  return (
    <label className="grid w-full max-w-xs gap-3 text-sm">
      <span className="flex justify-between">
        Guests <output className="tabular-nums">{guests}</output>
      </span>
      <Slider
        min={1}
        max={12}
        value={guests}
        onChange={(event) => setGuests(Number(event.currentTarget.value))}
      />
    </label>
  );
}
