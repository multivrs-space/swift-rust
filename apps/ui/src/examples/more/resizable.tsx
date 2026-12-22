"use client";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

/** With limits: `minSize` and `maxSize` stop either side from becoming too small to use. They are percentages of the whole width. */
export function Limited() {
  return (
    <ResizablePanelGroup
      defaultSize={50}
      minSize={30}
      maxSize={70}
      className="h-40 w-full max-w-lg text-sm"
    >
      <ResizablePanel index={0} className="p-4">
        Before
      </ResizablePanel>
      <ResizableHandle label="Compare before and after" />
      <ResizablePanel index={1} className="p-4">
        After
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

/** With something in each side: Panels scroll by themselves when their content is taller than the group. */
export function WithContent() {
  return (
    <ResizablePanelGroup
      defaultSize={40}
      minSize={25}
      maxSize={60}
      className="h-48 max-w-lg text-sm"
    >
      <ResizablePanel index={0}>
        <ul className="grid gap-2">
          {["Ada Obi", "Lin Kay", "Sam Moss"].map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </ResizablePanel>
      <ResizableHandle label="Resize the list of people" />
      <ResizablePanel index={1}>
        <p className="font-medium">Ada Obi</p>
        <p className="mt-1 text-muted-foreground">Joined in March. Looks after the harbour.</p>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
