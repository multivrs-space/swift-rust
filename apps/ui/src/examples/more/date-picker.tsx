"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";

/** Only days to come: `isDisabled` turns off days that make no sense, such as a delivery in the past. */
export function FutureOnly() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return <DatePicker placeholder="Delivery day" isDisabled={(day) => day < today} />;
}

/** From one day to another: Two pickers make a range. The second one starts from what was chosen in the first. */
export function Range() {
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label>Arrive</Label>
        <DatePicker
          value={from}
          onChange={(day) => {
            setFrom(day);
            if (to && to <= day) setTo(null);
          }}
        />
      </div>
      <div className="grid gap-1.5">
        <Label>Leave</Label>
        <DatePicker value={to} onChange={setTo} isDisabled={(day) => !!from && day <= from} />
      </div>
    </div>
  );
}

/** With a button to clear it: Keep the date in state, and set it to `null` to empty the field. */
export function Clearable() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 5, 12));
  return (
    <div className="flex items-center gap-2">
      <DatePicker value={date} onChange={setDate} placeholder="Any day" />
      <Button variant="ghost" disabled={!date} onClick={() => setDate(null)}>
        Clear
      </Button>
    </div>
  );
}
