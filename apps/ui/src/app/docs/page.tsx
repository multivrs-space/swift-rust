import type { ReactNode } from "react";
import type { Metadata } from "swift-rust";
import { DocHeader, DocPager } from "@/components/site/doc";
import { Icon } from "@/components/site/icon";
import { Stage } from "@/components/site/stage";
import { Button } from "@/components/ui/button";
import { CATEGORIES, COMPONENT_COUNTS, COMPONENTS } from "@/lib/components";
import { DESIGN_LIST } from "@/lib/designs";

export const metadata: Metadata = {
  title: "Introduction",
  description: "Components for swift-rust that you copy into your app, in twelve styles.",
};

function StartCard({
  href,
  title,
  text,
  children,
}: {
  href: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="group flex flex-col rounded-3xl bg-surface p-1.5 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span
        aria-hidden
        inert
        className="grid h-40 place-items-center overflow-hidden rounded-[1.15rem] bg-bg p-3 text-sm"
      >
        {children}
      </span>
      <span className="flex items-center justify-between px-3 pt-4 font-medium">
        {title}
        <Icon
          path="M5 12h14m-6-6 6 6-6 6"
          className="size-4 text-fg-muted transition-transform group-hover:translate-x-0.5"
        />
      </span>
      <span className="px-3 pb-3.5 pt-1 text-sm leading-relaxed text-fg-muted">{text}</span>
    </a>
  );
}

export default function IntroductionPage() {
  return (
    <article className="mx-auto max-w-4xl">
      <DocHeader
        title="Introduction"
        lead={`swift-rust ui is ${COMPONENT_COUNTS.available} components for the swift-rust framework and Tailwind v4. A command copies the source into your project, so every line is yours to change.`}
      />

      <div className="grid gap-3 md:grid-cols-3">
        <StartCard
          href="/docs/installation"
          title="Install"
          text="Set up a new app or an existing one."
        >
          <span className="w-full rounded-2xl bg-surface p-3.5 font-mono text-xs leading-6 text-fg-muted">
            <span className="text-fg">bunx @swift-rust/ui init</span>
            <br />+ lib/utils.ts
            <br />+ components/ui/designs.css
          </span>
        </StartCard>
        <StartCard
          href="/docs/components"
          title="Browse components"
          text="See each one live, in any style."
        >
          <span className="grid w-full gap-1 rounded-2xl bg-surface p-1.5">
            {["Navbar", "Navigation Menu", "Native Select"].map((name, index) => (
              <span
                key={name}
                className={`rounded-xl px-3 py-2 ${index === 0 ? "bg-surface-2 text-fg" : "text-fg-muted"}`}
              >
                {name}
              </span>
            ))}
          </span>
        </StartCard>
        <StartCard
          href="/docs/theming#styles"
          title="Pick a style"
          text="One class, on one button or the whole page."
        >
          <span className="grid w-full grid-cols-3 gap-1.5">
            {(["glass", "brutal", "clay", "glow", "retro", "3d"] as const).map((design) => (
              <Stage
                key={design}
                design={design}
                className="grid place-items-center rounded-xl py-4"
              >
                <Button size="xs">Save</Button>
              </Stage>
            ))}
          </span>
        </StartCard>
      </div>

      <h2 className="mt-16 text-2xl font-medium tracking-tight">What is inside</h2>
      <div className="mt-5 grid gap-2">
        {CATEGORIES.map((category) => (
          <a
            key={category.id}
            href={`/docs/components#${category.id}`}
            className="group flex items-center gap-4 rounded-2xl bg-surface p-1.5 pr-5 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-bg">
              <Icon path={category.icon} className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium">
                {category.name}{" "}
                <span className="font-normal text-fg-subtle">
                  {
                    COMPONENTS.filter(
                      (component) =>
                        component.category === category.id && component.status !== "soon",
                    ).length
                  }
                </span>
              </span>
              <span className="block text-sm text-fg-muted">{category.description}</span>
            </span>
            <Icon
              path="M7 17 17 7M8 7h9v9"
              className="size-4 shrink-0 text-fg-subtle transition-colors group-hover:text-fg"
            />
          </a>
        ))}
      </div>

      <h2 className="mt-16 text-2xl font-medium tracking-tight">How a component is described</h2>
      <dl className="mt-5 grid gap-3 md:grid-cols-3">
        {[
          ["variant", "What it is for: the main action, a second choice, something destructive."],
          ["size", "How much room it takes, from xs to lg, with square sizes for icons."],
          ["design", `How it looks: one of ${DESIGN_LIST.length} styles, or your own.`],
        ].map(([name, text]) => (
          <div key={name} className="rounded-2xl bg-surface p-5">
            <dt className="font-mono text-sm">{name}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-fg-muted">{text}</dd>
          </div>
        ))}
      </dl>

      <DocPager next={{ href: "/docs/installation", label: "Installation" }} />
    </article>
  );
}
