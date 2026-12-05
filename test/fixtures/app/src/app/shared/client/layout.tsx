"use client";
import { type ReactNode, useState } from "react";

export default function ClientLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div data-client-layout={open ? "open" : "closed"}>
      <button type="button" data-client-layout-toggle onClick={() => setOpen(!open)}>
        {open ? "hide" : "show"}
      </button>
      {open ? children : null}
    </div>
  );
}
