"use client";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

export default function Example() {
  return (
    <ResizablePanelGroup defaultSize={35} className="h-40 max-w-lg text-sm">
      <ResizablePanel index={0}>Files</ResizablePanel>
      <ResizableHandle label="Resize the file list" />
      <ResizablePanel index={1}>Editor</ResizablePanel>
    </ResizablePanelGroup>
  );
}
