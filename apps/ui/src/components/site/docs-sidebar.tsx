"use client";

import * as React from "react";
import { usePathname } from "swift-rust/router";
import { CATEGORIES, type CategoryId, COMPONENT_COUNTS, COMPONENTS } from "@/lib/components";
import { Icon } from "./icon";

export const DOCS_SECTIONS = [
  { href: "/docs", label: "Introduction" },
  { href: "/docs/installation", label: "Installation" },
  { href: "/docs/theming", label: "Theming and styles" },
  { href: "/docs/cli", label: "CLI" },
  { href: "/docs/charts", label: "Charts" },
];

const FOCUS = "focus-visible:outline-2 focus-visible:outline-accent";

function SidebarLink({
  href,
  active,
  onNavigate,
  tag,
  children,
}: {
  href: string;
  active: boolean;
  onNavigate?: () => void;
  tag?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-9 items-center justify-between rounded-lg px-3 text-sm transition-colors max-xl:min-h-11 max-xl:text-base ${FOCUS} ${
        active ? "bg-bg font-medium text-fg" : "text-fg-muted hover:text-fg"
      }`}
    >
      {children}
      {tag && (
        <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.7rem] text-fg-muted">
          {tag}
        </span>
      )}
    </a>
  );
}

export function DocsSidebar({
  variant = "desktop",
  onNavigate,
}: {
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const path = usePathname();
  const mobile = variant === "mobile";
  const [category, setCategory] = React.useState<CategoryId | null>(null);
  const [filter, setFilter] = React.useState("");
  const words = filter.trim().toLowerCase();

  const groups = CATEGORIES.filter((group) => !category || group.id === category)
    .map((group) => ({
      ...group,
      components: COMPONENTS.filter(
        (component) =>
          component.category === group.id && component.name.toLowerCase().includes(words),
      ),
    }))
    .filter((group) => group.components.length > 0);

  return (
    <div
      className={
        mobile
          ? "pb-12"
          : "sticky top-16 flex h-[calc(100vh-5rem)] flex-col rounded-3xl bg-surface p-2.5"
      }
    >
      <div className="grid min-w-0 gap-1.5">
        <a
          href="/docs/components"
          onClick={onNavigate}
          aria-current={path === "/docs/components" ? "page" : undefined}
          className={`flex h-10 items-center gap-2.5 rounded-xl bg-bg px-3 text-sm font-medium transition-colors hover:text-accent ${FOCUS}`}
        >
          <Icon path="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
          Browse all components
        </a>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings form styling this row does not want */}
        <div
          role="group"
          aria-label="Category"
          className="grid grid-cols-5 gap-1 rounded-xl bg-bg p-1"
        >
          {CATEGORIES.map((group) => (
            <button
              key={group.id}
              type="button"
              title={group.name}
              aria-label={group.name}
              aria-pressed={category === group.id}
              onClick={() => setCategory(category === group.id ? null : group.id)}
              className={`grid h-7 place-items-center rounded-lg text-fg-subtle transition-colors hover:text-fg aria-pressed:bg-surface-2 aria-pressed:text-fg max-xl:h-9 ${FOCUS}`}
            >
              <Icon path={group.icon} />
            </button>
          ))}
        </div>
        <label className="flex h-10 items-center gap-2.5 rounded-xl bg-bg px-3 text-fg-subtle focus-within:outline-2 focus-within:outline-accent">
          <Icon path="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4" />
          <span className="sr-only">Filter components</span>
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder={`Filter ${COMPONENT_COUNTS.total} components`}
            className="w-full bg-transparent text-sm text-fg outline-hidden placeholder:text-fg-subtle"
          />
        </label>
      </div>

      <nav
        aria-label="Docs"
        className={`docs-sidebar-scroll mt-4 grid content-start gap-5 ${mobile ? "" : "min-h-0 flex-1 overflow-y-auto pb-6 [mask-image:linear-gradient(#000_90%,transparent)]"}`}
        data-sr-scroll-preserve={mobile ? undefined : "ui-docs-sidebar"}
      >
        {!words && !category && (
          <div>
            <p className="px-3 pb-1.5 text-sm text-fg-subtle">Get started</p>
            {DOCS_SECTIONS.map((section) => (
              <SidebarLink
                key={section.href}
                href={section.href}
                active={path === section.href}
                onNavigate={onNavigate}
              >
                {section.label}
              </SidebarLink>
            ))}
          </div>
        )}
        {groups.map((group) => (
          <div key={group.id}>
            <p className="px-3 pb-1.5 text-sm text-fg-subtle">{group.name}</p>
            {group.components.map((component) => {
              const href = `/docs/components/${component.slug}`;
              return (
                <SidebarLink
                  key={component.slug}
                  href={href}
                  active={path === href}
                  onNavigate={onNavigate}
                  tag={
                    component.status === "soon" ? "Soon" : component.original ? "New" : undefined
                  }
                >
                  {component.name}
                </SidebarLink>
              );
            })}
          </div>
        ))}
        {groups.length === 0 && (
          <p className="px-3 text-sm text-fg-muted">No component is called “{filter.trim()}”.</p>
        )}
      </nav>
    </div>
  );
}
