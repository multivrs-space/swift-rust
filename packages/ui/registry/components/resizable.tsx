"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

const ResizableContext = React.createContext<{
  size: number;
  resize: (size: number) => void;
  min: number;
  max: number;
  group: React.RefObject<HTMLDivElement | null>;
} | null>(null);

export interface ResizablePanelGroupProps {
  /** Width of the first panel, as a percentage. */
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  className?: string;
  children: React.ReactNode;
}

export function ResizablePanelGroup({
  defaultSize = 50,
  minSize = 15,
  maxSize = 85,
  className,
  children,
}: ResizablePanelGroupProps) {
  const [size, setSize] = React.useState(defaultSize);
  const group = React.useRef<HTMLDivElement>(null);
  const resize = (next: number) => setSize(Math.min(maxSize, Math.max(minSize, next)));
  return (
    <ResizableContext.Provider value={{ size, resize, min: minSize, max: maxSize, group }}>
      <div
        ref={group}
        className={cn(
          "ui-card flex w-full overflow-hidden rounded-lg border border-border",
          className,
        )}
      >
        {children}
      </div>
    </ResizableContext.Provider>
  );
}

export function ResizablePanel({
  index = 0,
  className,
  children,
}: {
  /** 0 for the first panel, 1 for the second. */
  index?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const size = React.useContext(ResizableContext)?.size ?? 50;
  return (
    <div
      className={cn("min-w-0 overflow-auto p-4", className)}
      style={{ flexBasis: `${index === 0 ? size : 100 - size}%` }}
    >
      {children}
    </div>
  );
}

export function ResizableHandle({ label = "Resize panels" }: { label?: string }) {
  const context = React.useContext(ResizableContext);
  if (!context) throw new Error("ResizableHandle must be used inside <ResizablePanelGroup>");
  const { size, resize, min, max, group } = context;
  return (
    // biome-ignore lint/a11y/useSemanticElements: an <hr> can't be a focusable, draggable handle
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(size)}
      aria-valuemin={min}
      aria-valuemax={max}
      onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
      onPointerMove={(event) => {
        const box = group.current?.getBoundingClientRect();
        if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        resize(((event.clientX - box.left) / box.width) * 100);
      }}
      onKeyDown={(event) => {
        const next = { ArrowLeft: size - 5, ArrowRight: size + 5, Home: min, End: max }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        resize(next);
      }}
      className="relative w-px shrink-0 cursor-col-resize touch-none bg-border after:absolute after:inset-y-0 after:-left-1.5 after:w-3 hover:bg-primary focus-visible:bg-ring focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
    />
  );
}
