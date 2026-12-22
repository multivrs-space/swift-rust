"use client";

import { Pin } from "lucide-react";
import { useState } from "react";
import { Toggle } from "@/components/ui/toggle";

/** Only an icon: Name what it does with `aria-label`, and keep the name the same in both states. The pressed state already says whether it is on. */
export function IconOnly() {
  const [pinned, setPinned] = useState(false);
  return (
    <Toggle aria-label="Pin to the top" pressed={pinned} onClick={() => setPinned(!pinned)}>
      <Pin aria-hidden fill={pinned ? "currentColor" : "none"} />
    </Toggle>
  );
}

/** Sizes: The same steps as Button. */
export function Sizes() {
  return (
    <div className="flex items-center gap-3">
      <Toggle size="sm" variant="outline" pressed>
        Small
      </Toggle>
      <Toggle variant="outline" pressed>
        Default
      </Toggle>
      <Toggle size="lg" variant="outline" pressed>
        Large
      </Toggle>
    </div>
  );
}

/** With an outline: Use `outline` when it stands alone, so people can see that it can be pressed. */
export function Outlined() {
  const [saved, setSaved] = useState(false);
  return (
    <Toggle variant="outline" pressed={saved} onClick={() => setSaved(!saved)}>
      {saved ? "Saved" : "Save for later"}
    </Toggle>
  );
}
