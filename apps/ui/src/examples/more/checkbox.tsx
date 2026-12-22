"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

const TOPPINGS = ["Olives", "Peppers", "Basil"];

/** Ticking them all: The first box controls the others. When only some are ticked it shows a dash, which is set on the element as `indeterminate`. */
export function SelectAll() {
  const [chosen, setChosen] = useState(["Olives"]);
  const all = chosen.length === TOPPINGS.length;
  return (
    <div className="grid gap-3 text-sm">
      <label className="flex items-center gap-2 font-medium">
        <Checkbox
          checked={all}
          ref={(box) => {
            if (box) box.indeterminate = !all && chosen.length > 0;
          }}
          onChange={() => setChosen(all ? [] : TOPPINGS)}
        />
        Everything
      </label>
      {TOPPINGS.map((topping) => (
        <label key={topping} className="ml-6 flex items-center gap-2">
          <Checkbox
            checked={chosen.includes(topping)}
            onChange={() =>
              setChosen(
                chosen.includes(topping)
                  ? chosen.filter((one) => one !== topping)
                  : [...chosen, topping],
              )
            }
          />
          {topping}
        </label>
      ))}
    </div>
  );
}

/** With an explanation: Link the extra text with `aria-describedby`, so it is read out after the label. */
export function Described() {
  return (
    <div className="flex max-w-sm gap-3 text-sm">
      <Checkbox id="gift" aria-describedby="gift-help" className="mt-0.5" />
      <div>
        <label htmlFor="gift" className="font-medium">
          This is a gift
        </label>
        <p id="gift-help" className="text-muted-foreground">
          We leave the price out of the parcel.
        </p>
      </div>
    </div>
  );
}

/** Turned off: `disabled` works with both states. Say why it can't be changed. */
export function Disabled() {
  return (
    <div className="grid gap-3 text-sm">
      <label className="flex items-center gap-2 opacity-60">
        <Checkbox checked readOnly disabled /> Security emails, which we always send
      </label>
      <label className="flex items-center gap-2 opacity-60">
        <Checkbox disabled /> Text messages, once you add a number
      </label>
    </div>
  );
}
