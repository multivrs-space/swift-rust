"use client";
import { cloneElement, isValidElement, type ReactElement, type ReactNode, useState } from "react";

// asChild-style: merges props into the server-rendered child element.
export function Slot({ children }: { children: ReactNode }) {
  const [clicks, setClicks] = useState(0);
  if (!isValidElement(children)) return <>{children}</>;
  return cloneElement(children as ReactElement<Record<string, unknown>>, {
    "data-slotted": String(clicks),
    onClick: (event: { preventDefault(): void }) => {
      event.preventDefault();
      setClicks((n) => n + 1);
    },
  });
}
