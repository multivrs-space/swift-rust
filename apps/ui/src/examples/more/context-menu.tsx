"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

/** On a picture: Wrap the thing itself in the trigger. The menu replaces the browser's own, so only do this where yours is more useful. */
export function OnImage() {
  const [last, setLast] = useState("Right-click the photo");
  return (
    <div className="flex flex-col items-center gap-3 text-sm">
      <ContextMenu>
        <ContextMenuTrigger>
          <img src="/images/collage.jpg" alt="A paper collage" className="h-40 rounded-xl" />
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel>collage.jpg</ContextMenuLabel>
          <ContextMenuItem onClick={() => setLast("Set as the cover")}>
            Set as cover
          </ContextMenuItem>
          <ContextMenuItem onClick={() => setLast("Copied")}>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-muted-foreground">{last}</p>
    </div>
  );
}

/** Stay open after a choice: `keepOpen` lets people change several things in one go. */
export function KeepOpen() {
  const [size, setSize] = useState(14);
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-32 w-full max-w-sm place-items-center rounded-xl border border-dashed border-input">
        <span style={{ fontSize: size }}>Right-click to resize</span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem keepOpen onClick={() => setSize(size + 2)}>
          Bigger
        </ContextMenuItem>
        <ContextMenuItem keepOpen onClick={() => setSize(size - 2)}>
          Smaller
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

/** On a row in a list: Put each row in its own menu, so the actions know which row they are about. */
export function OnRows() {
  return (
    <ul className="grid w-full max-w-sm gap-1 text-sm">
      {["Invoice 12", "Invoice 13"].map((name) => (
        <li key={name}>
          <ContextMenu>
            <ContextMenuTrigger className="rounded-lg px-3 py-2 hover:bg-muted">
              {name}
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuLabel>{name}</ContextMenuLabel>
              <ContextMenuItem>Open</ContextMenuItem>
              <ContextMenuItem>Send again</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </li>
      ))}
    </ul>
  );
}
