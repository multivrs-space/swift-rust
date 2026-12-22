"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function Example() {
  const [volume, setVolume] = useState(40);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Label htmlFor="volume">Volume: {volume}</Label>
      <Slider
        id="volume"
        value={volume}
        onChange={(event) => setVolume(Number(event.target.value))}
      />
    </div>
  );
}
