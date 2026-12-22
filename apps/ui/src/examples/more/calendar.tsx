"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";

/** Days people can't pick: `isDisabled` is asked about each day. Return `true` to turn it off. Here, that is every weekend. */
export function WorkingDays() {
  return (
    <Calendar
      defaultValue={new Date(2026, 5, 18)}
      isDisabled={(day) => day.getDay() === 0 || day.getDay() === 6}
    />
  );
}

/** Another language: `locale` changes the names of the months and days. */
export function French() {
  return <Calendar locale="fr" defaultValue={new Date(2026, 5, 18)} />;
}

/** Between two dates: Compare each day with the first and last you accept. Say what they are, so that people know why days are grey. */
export function WithLimits() {
  const [date, setDate] = useState(new Date(2026, 5, 12));
  const first = new Date(2026, 5, 8);
  const last = new Date(2026, 5, 26);
  return (
    <div className="flex flex-col items-center gap-3 text-sm">
      <Calendar value={date} onChange={setDate} isDisabled={(day) => day < first || day > last} />
      <p className="text-muted-foreground">You can collect it from 8 to 26 June.</p>
    </div>
  );
}
