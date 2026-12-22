"use client";

import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

/** With more to read: `label` can hold more than a word. Put what sets the choices apart, such as the price, right beside them. */
export function Described() {
  return (
    <RadioGroup defaultValue="standard" aria-label="Delivery" className="gap-4 text-sm">
      <RadioGroupItem
        value="standard"
        label={
          <span>
            Standard <span className="block text-muted-foreground">3 to 5 days, free</span>
          </span>
        }
      />
      <RadioGroupItem
        value="express"
        label={
          <span>
            Express <span className="block text-muted-foreground">Tomorrow, €9</span>
          </span>
        }
      />
    </RadioGroup>
  );
}

/** Change something else: Keep `value` in state when the choice affects the rest of the page. */
export function Controlled() {
  const [size, setSize] = useState("m");
  return (
    <div className="grid gap-4 text-sm">
      <RadioGroup value={size} onValueChange={setSize} aria-label="Size">
        <RadioGroupItem value="s" label="Small" />
        <RadioGroupItem value="m" label="Medium" />
        <RadioGroupItem value="l" label="Large" disabled />
      </RadioGroup>
      <p className="text-muted-foreground">{size === "s" ? "4 left" : "12 left"}</p>
    </div>
  );
}
