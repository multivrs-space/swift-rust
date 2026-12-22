"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function Example() {
  return (
    <RadioGroup defaultValue="weekly" aria-label="How often to email you" className="text-sm">
      <RadioGroupItem value="daily" label="Every day" />
      <RadioGroupItem value="weekly" label="Once a week" />
      <RadioGroupItem value="never" label="Never" />
    </RadioGroup>
  );
}
