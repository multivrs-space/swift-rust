"use client";

import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Several at once: `type="multiple"` lets any number be on, and gives you a list. */
export function Multiple() {
  const [days, setDays] = useState<string[]>(["Mon", "Wed"]);
  return (
    <div className="grid justify-items-center gap-3 text-sm">
      <ToggleGroup
        type="multiple"
        aria-label="Days"
        value={days}
        onValueChange={(next) => setDays(next as string[])}
      >
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => (
          <ToggleGroupItem key={day} value={day}>
            {day}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-muted-foreground">
        {days.length ? `Open ${days.length} days a week` : "Closed"}
      </p>
    </div>
  );
}

/** Icons: Each one needs its own `aria-label`, and the group needs one too. */
export function Icons() {
  return (
    <ToggleGroup defaultValue="left" aria-label="Align text">
      <ToggleGroupItem value="left" aria-label="Left">
        <AlignLeft aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Centre">
        <AlignCenter aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Right">
        <AlignRight aria-hidden />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
