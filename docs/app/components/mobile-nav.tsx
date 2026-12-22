"use client";

import { useEffect, useState } from "react";
import { usePathname } from "swift-rust/router";
import { NavList } from "./nav-list";

export function MobileNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: close after going to a page
  useEffect(() => setOpen(false), [path]);

  return (
    <div className="mobile-nav">
      <button
        type="button"
        className="icon-button"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h16"} strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <nav aria-label="Documentation">
          <NavList all />
        </nav>
      )}
    </div>
  );
}
