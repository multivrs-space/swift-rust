"use client";
import * as React from "react";
import {
  MenuItem,
  type MenuItemProps,
  MenuLabel,
  MenuPanel,
  MenuSeparator,
  MenuShortcut,
} from "@/components/ui/menu";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

interface Point {
  x: number;
  y: number;
}

const ContextMenuContext = React.createContext<{
  point: Point | null;
  setPoint: (point: Point | null) => void;
  trigger: React.RefObject<HTMLDivElement | null>;
  panel: React.RefObject<HTMLDivElement | null>;
} | null>(null);

function useContextMenu(part: string) {
  const context = React.useContext(ContextMenuContext);
  if (!context) throw new Error(`${part} must be used inside <ContextMenu>`);
  return context;
}

export function ContextMenu({ children }: { children: React.ReactNode }) {
  const [point, setPoint] = React.useState<Point | null>(null);
  const trigger = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  return (
    <ContextMenuContext.Provider value={{ point, setPoint, trigger, panel }}>
      {children}
    </ContextMenuContext.Provider>
  );
}

export function ContextMenuTrigger({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { setPoint, trigger } = useContextMenu("ContextMenuTrigger");
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the browser's own context menu key and right click land here
    <div
      ref={trigger}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need to reach the area to open its menu
      tabIndex={0}
      className={cn(
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
      onContextMenu={(event) => {
        event.preventDefault();
        const box = event.currentTarget.getBoundingClientRect();
        const byKeyboard = event.clientX === 0 && event.clientY === 0;
        setPoint(
          byKeyboard
            ? { x: box.left + 16, y: box.top + 16 }
            : { x: event.clientX, y: event.clientY },
        );
      }}
    >
      {children}
    </div>
  );
}

export function ContextMenuContent(props: React.HTMLAttributes<HTMLDivElement>) {
  const { point } = useContextMenu("ContextMenuContent");
  if (!point) return null;
  return <ContextMenuPanel key={`${point.x},${point.y}`} point={point} {...props} />;
}

function ContextMenuPanel({
  point,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { point: Point }) {
  const { setPoint, trigger, panel } = useContextMenu("ContextMenuContent");
  const close = () => {
    setPoint(null);
    trigger.current?.focus();
  };
  useDismiss(panel, true, (byKeyboard) => (byKeyboard ? close() : setPoint(null)));

  React.useLayoutEffect(() => {
    const element = panel.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    element.style.left = `${Math.max(8, Math.min(point.x, window.innerWidth - box.width - 8))}px`;
    element.style.top = `${Math.max(8, Math.min(point.y, window.innerHeight - box.height - 8))}px`;
    const onScroll = () => setPoint(null);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [panel, point, setPoint]);

  return (
    <div ref={panel} className="fixed z-50" style={{ left: point.x, top: point.y }}>
      <MenuPanel aria-label="Context menu" onClose={close} className={className} {...props} />
    </div>
  );
}

export function ContextMenuItem(props: MenuItemProps) {
  return <MenuItem {...props} />;
}

export function ContextMenuSeparator(props: React.HTMLAttributes<HTMLHRElement>) {
  return <MenuSeparator {...props} />;
}

export function ContextMenuLabel(props: React.HTMLAttributes<HTMLDivElement>) {
  return <MenuLabel {...props} />;
}

export function ContextMenuShortcut(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <MenuShortcut {...props} />;
}
