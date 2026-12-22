"use client";

import { usePathname } from "swift-rust/router";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/docs", label: "Docs" },
  { href: "/docs/components", label: "Components" },
  { href: "/docs/charts", label: "Charts" },
];

const OWN_SECTIONS = ["/docs/components", "/docs/charts"];

function isActive(pathname: string, href: string): boolean {
  if (OWN_SECTIONS.includes(href)) return pathname.startsWith(href);
  if (href === "/docs") {
    return (
      pathname.startsWith("/docs") && !OWN_SECTIONS.some((section) => pathname.startsWith(section))
    );
  }
  return pathname === href;
}

export function NavLinks() {
  const path = usePathname();

  return (
    <nav className="hidden items-center gap-1 xl:flex">
      {LINKS.map((link) => {
        const active = isActive(path, link.href);
        return (
          <a
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={
              "inline-flex h-9 items-center rounded-xl px-3 text-sm leading-none transition-colors " +
              (active ? "bg-surface text-fg" : "text-fg-muted hover:text-fg")
            }
          >
            {link.label}
          </a>
        );
      })}
    </nav>
  );
}
