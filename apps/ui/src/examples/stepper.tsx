"use client";

import { Stepper } from "@/components/ui/stepper";

export default function Example() {
  return (
    <Stepper
      className="max-w-lg"
      current={1}
      steps={[
        { title: "Address", description: "Done" },
        { title: "Payment", description: "Card or bank" },
        { title: "Review", description: "Check and order" },
      ]}
    />
  );
}
