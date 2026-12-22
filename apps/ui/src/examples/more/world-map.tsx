"use client";

import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { WorldMap } from "@/components/ui/world-map";

const MIDNIGHT = Date.UTC(2026, 5, 21);

/** Day and night: `daylightAt` lights the places where the sun is up. Pass the current time, or let people pick one. */
export function Daylight() {
  const [hour, setHour] = React.useState(9);
  return (
    <div className="flex w-full flex-col gap-5">
      <WorldMap
        label={`Day and night at ${hour}:00 in Greenwich on 21 June`}
        daylightAt={MIDNIGHT + hour * 3_600_000}
        places={[
          { name: "Lagos", at: [6.52, 3.38], detail: "Support, 8 to 16" },
          { name: "Auckland", at: [-36.85, 174.76], detail: "Support, 8 to 16", side: "left" },
        ]}
      />
      <div className="flex items-center gap-4 text-sm text-foreground">
        <span className="w-28 shrink-0 tabular-nums">{hour}:00 UTC</span>
        <Slider
          aria-label="Hour of the day"
          min={0}
          max={23}
          value={hour}
          onChange={(event) => setHour(Number(event.target.value))}
        />
      </div>
    </div>
  );
}

/** Over the edge: A line takes the shorter way round, so it can leave on one side and come back on the other. */
export function AcrossThePacific() {
  return (
    <WorldMap
      label="A cable from Tokyo to Los Angeles and Santiago"
      places={[
        { name: "Tokyo", at: [35.68, 139.69], side: "left" },
        { name: "Los Angeles", at: [34.05, -118.24] },
        { name: "Santiago", at: [-33.45, -70.67] },
      ]}
      links={[
        ["Tokyo", "Los Angeles"],
        ["Los Angeles", "Santiago"],
      ]}
    />
  );
}
