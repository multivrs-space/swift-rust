"use client";

import { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";

export default function Example() {
  const [date, setDate] = useState<Date | null>(null);
  return <DatePicker placeholder="Choose a start date" onChange={setDate} value={date} />;
}
