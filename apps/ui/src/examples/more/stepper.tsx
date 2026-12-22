"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";

const STEPS = [
  { title: "Basket", description: "3 items" },
  { title: "Address", description: "Where to send it" },
  { title: "Payment", description: "Card or bank" },
];

/** Move through it: `current` counts from 0. Change it when someone finishes a step. */
export function Moving() {
  const [current, setCurrent] = useState(0);
  return (
    <div className="grid w-full max-w-lg justify-items-center gap-6">
      <Stepper steps={STEPS} current={current} className="w-full" />
      <div className="flex gap-3">
        <Button variant="outline" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          Back
        </Button>
        <Button disabled={current === STEPS.length - 1} onClick={() => setCurrent(current + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

/** Top to bottom: `orientation="vertical"` leaves room for longer descriptions, and fits on a phone. */
export function Vertical() {
  return (
    <Stepper
      orientation="vertical"
      current={1}
      steps={[
        { title: "Order received", description: "18 June, 09:12" },
        { title: "Packed", description: "We're waiting for the courier" },
        { title: "Delivered", description: "Expected on 20 June" },
      ]}
    />
  );
}
