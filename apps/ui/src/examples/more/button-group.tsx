"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** A main action with more behind it: The first button does the usual thing. The small one opens the rest. */
export function Split() {
  return (
    <ButtonGroup aria-label="Merge">
      <Button>Merge</Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" aria-label="Other ways to merge">
            ▾
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Squash and merge</DropdownMenuItem>
          <DropdownMenuItem>Rebase and merge</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}

/** Stacked: Turn it on its side with `orientation="vertical"`, such as for controls at the edge of a map. */
export function Vertical() {
  const [floor, setFloor] = useState(1);
  return (
    <div className="flex items-center gap-4">
      <ButtonGroup orientation="vertical" aria-label="Floor">
        <Button variant="outline" onClick={() => setFloor(floor + 1)}>
          Up
        </Button>
        <Button variant="outline" onClick={() => setFloor(Math.max(0, floor - 1))}>
          Down
        </Button>
      </ButtonGroup>
      <p className="text-sm">Floor {floor}</p>
    </div>
  );
}
