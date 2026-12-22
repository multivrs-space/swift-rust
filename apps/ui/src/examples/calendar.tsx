"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";

export default function Example() {
  const [date, setDate] = useState(new Date(2026, 5, 18));
  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar value={date} onChange={setDate} isDisabled={(day) => day.getDay() === 0} />
      <p className="text-sm text-muted-foreground">
        {date.toLocaleDateString("en", { dateStyle: "long" })}
      </p>
    </div>
  );
}
