"use client";

import { Archive, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";

/** On icon buttons: A tooltip shows the name of a button that has only an icon. Phones don't show it, so the button still needs an `aria-label`. */
export function IconButtons() {
  return (
    <TooltipProvider>
      <div className="flex gap-2">
        <Tooltip label="Archive">
          <Button variant="outline" size="icon" aria-label="Archive">
            <Archive aria-hidden />
          </Button>
        </Tooltip>
        <Tooltip label="Delete">
          <Button variant="outline" size="icon" aria-label="Delete">
            <Trash2 aria-hidden />
          </Button>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

/** On anything that takes focus: It opens on keyboard focus too, so only put it on things people can reach with Tab. */
export function OnLink() {
  return (
    <TooltipProvider>
      <p className="text-sm">
        Press <Kbd>Tab</Kbd> to reach{" "}
        <Tooltip label="Opens the introduction">
          <a href="/docs" className="underline underline-offset-4">
            the guide
          </a>
        </Tooltip>
      </p>
    </TooltipProvider>
  );
}

/** With the shortcut: A tooltip is a good place to teach people the keys for a button they already use. */
export function Shortcut() {
  return (
    <TooltipProvider>
      <Tooltip label="Search (⌘K)">
        <Button variant="outline">Search</Button>
      </Tooltip>
    </TooltipProvider>
  );
}
