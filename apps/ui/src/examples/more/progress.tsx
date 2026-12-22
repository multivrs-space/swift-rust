"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";

/** With its numbers: A bar shows roughly how much. Add the numbers when people need to know exactly. */
export function WithNumbers() {
  return (
    <div className="grid w-full max-w-sm gap-2 text-sm">
      <div className="flex justify-between">
        <span id="progress-seats">Seats</span>
        <span className="tabular-nums text-muted-foreground">8 of 10</span>
      </div>
      <Progress value={8} max={10} aria-labelledby="progress-seats" />
    </div>
  );
}

/** While something happens: Change `value` as the work moves on. Only move it forward, because a bar that goes back looks broken. */
export function Moving() {
  const [value, setValue] = useState(10);
  useEffect(() => {
    const timer = setInterval(() => setValue((now) => (now >= 100 ? 0 : now + 10)), 700);
    return () => clearInterval(timer);
  }, []);
  return <Progress className="max-w-sm" value={value} aria-label="Copying files" />;
}

/** Out of a number you know: Set `max` to the total, and pass the real count instead of working out a percentage. */
export function OutOf() {
  return (
    <div className="grid w-full max-w-xs gap-2 text-sm">
      <span id="lessons">7 of 12 lessons</span>
      <Progress value={7} max={12} aria-labelledby="lessons" />
    </div>
  );
}
