"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/** Works straight away: A switch changes something the moment you press it. If people have to press Save afterwards, use a Checkbox. */
export function Live() {
  const [on, setOn] = useState(false);
  return (
    <div className="flex items-center gap-3 text-sm">
      <Switch id="switch-quiet" checked={on} onChange={(event) => setOn(event.target.checked)} />
      <Label htmlFor="switch-quiet">{on ? "Quiet until tomorrow" : "Notifications are on"}</Label>
    </div>
  );
}

/** With an explanation: Say what happens when it is on. Link the words with `aria-describedby`. */
export function Described() {
  return (
    <div className="flex w-full max-w-sm items-start justify-between gap-6 text-sm">
      <div>
        <Label htmlFor="switch-public">Public profile</Label>
        <p id="switch-public-help" className="mt-1 text-muted-foreground">
          Anyone with the link can see your name and photo.
        </p>
      </div>
      <Switch id="switch-public" aria-describedby="switch-public-help" />
    </div>
  );
}
