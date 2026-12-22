"use client";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";

export default function Example() {
  return (
    <TooltipProvider>
      <Tooltip label="Copies the link">
        <Button variant="outline">Copy</Button>
      </Tooltip>
    </TooltipProvider>
  );
}
