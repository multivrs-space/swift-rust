"use client";

import { useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";
import { NativeSelect } from "@/components/ui/native-select";

const VISITORS = Array.from({ length: 90 }, (_, day) => ({
  date: new Date(Date.UTC(2026, 3, day + 1)).toISOString().slice(0, 10),
  desktop: Math.round(230 + day + 70 * Math.sin(day / 1.1) + 60 * Math.sin(day / 6)),
  phone: Math.round(140 + day * 1.6 + 40 * Math.sin(day / 1.1 + 1) + 30 * Math.sin(day / 9)),
}));

export default function Example() {
  const [days, setDays] = useState(90);
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader className="flex-row items-start">
        <div className="grid gap-2">
          <CardTitle>Visitors</CardTitle>
          <CardDescription>Drag across the chart to compare two days.</CardDescription>
        </div>
        <CardAction>
          <NativeSelect
            aria-label="Period"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
          >
            <option value={90}>Last 3 months</option>
            <option value={30}>Last 30 days</option>
            <option value={7}>Last 7 days</option>
          </NativeSelect>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Chart
          type="area"
          label="Visitors each day"
          data={VISITORS.slice(-days)}
          x="date"
          series={["desktop", "phone"]}
        />
      </CardContent>
    </Card>
  );
}
