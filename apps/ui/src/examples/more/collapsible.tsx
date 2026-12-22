"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

/** A button that says what it will do: Control `open` yourself, and change the words with it. */
export function ChangingLabel() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full max-w-sm text-sm">
      <p>Tomatoes, onion, garlic</p>
      <CollapsibleContent className="pt-1">Olive oil, basil, salt, black pepper</CollapsibleContent>
      <CollapsibleTrigger asChild>
        <Button variant="link" className="px-0">
          {open ? "Show fewer" : "Show all 7 ingredients"}
        </Button>
      </CollapsibleTrigger>
    </Collapsible>
  );
}

/** Open to begin with: `defaultOpen` shows the content first, and still lets people put it away. */
export function StartsOpen() {
  return (
    <Collapsible defaultOpen className="w-full max-w-sm text-sm">
      <CollapsibleTrigger className="font-medium">What's in the box</CollapsibleTrigger>
      <CollapsibleContent className="pt-2 text-muted-foreground">
        The lamp, a bulb and a two-metre cable.
      </CollapsibleContent>
    </Collapsible>
  );
}

/** Opened from somewhere else: Pass `open` and `onOpenChange` to keep the state yourself, for example to open it from another button. */
export function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <Button variant="outline" onClick={() => setOpen(!open)}>
        {open ? "Hide" : "Show"} the address
      </Button>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger>Where to find us</CollapsibleTrigger>
        <CollapsibleContent>12 Harbour Road, beside the ferry.</CollapsibleContent>
      </Collapsible>
    </div>
  );
}
