import type { Metadata } from "swift-rust";
import { OPEN_SCENES } from "@/components/site/open-scenes";
import { OnStage, Stage } from "@/components/site/stage";
import { StyleSwitcher } from "@/components/site/style-switcher";
import type { Design } from "@/components/ui/design";
import { EXAMPLES } from "@/examples";
import { COMPONENT_DOCS } from "@/lib/component-docs";
import { CATEGORIES, COMPONENT_COUNTS, COMPONENTS, type ComponentEntry } from "@/lib/components";
import { DESIGN_LIST } from "@/lib/designs";

export const metadata: Metadata = {
  title: "Components",
  description: "Every component in the swift-rust ui registry, shown in twelve styles.",
};

const ORDER: Design[] = [
  "glass",
  "brutal",
  "soft",
  "glow",
  "clay",
  "flat",
  "retro",
  "gradient",
  "neo",
  "terminal",
  "sketch",
  "3d",
];

function ComponentCard({ component, design }: { component: ComponentEntry; design: Design }) {
  const Example = EXAMPLES[component.slug];
  return (
    <article className="group relative flex flex-col rounded-3xl bg-surface p-1.5 transition-colors hover:bg-surface-2">
      <div className="overflow-hidden rounded-[1.15rem]" inert aria-hidden>
        <Stage design={design} className="grid h-60 place-items-center overflow-hidden p-5">
          <div className="stage-small flex w-full items-center justify-center">
            {OPEN_SCENES[component.slug] ??
              (Example && (
                <OnStage slug={component.slug}>
                  <Example />
                </OnStage>
              ))}
          </div>
        </Stage>
      </div>
      <div className="px-3.5 pb-4 pt-4">
        <h3 className="text-lg font-medium tracking-tight">
          <a
            href={`/docs/components/${component.slug}`}
            className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-hidden focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {component.name}
          </a>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-fg-muted">
          {COMPONENT_DOCS[component.slug]?.description}
        </p>
      </div>
    </article>
  );
}

export default function ComponentsIndexPage() {
  let shown = 0;
  return (
    <div id="gallery">
      <header className="grid items-end gap-5 pb-8 lg:grid-cols-2">
        <h1 className="text-5xl font-medium tracking-[-0.045em] sm:text-6xl">Components</h1>
        <p className="max-w-lg text-lg leading-relaxed text-fg-muted lg:justify-self-end">
          {COMPONENT_COUNTS.available} components in {DESIGN_LIST.length} styles. Pick a style to
          see all of them in it, then copy the code into your app.
        </p>
      </header>

      <div className="sticky top-14 z-30 -mx-2 bg-bg/90 px-2 py-2 backdrop-blur-md">
        <StyleSwitcher scope="#gallery" mixed />
      </div>

      {CATEGORIES.map((category) => (
        <section key={category.id} id={category.id} className="scroll-mt-32 pt-12">
          <h2 className="text-2xl font-medium tracking-tight">{category.name}</h2>
          <p className="mt-1.5 text-fg-muted">{category.description}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {COMPONENTS.filter(
              (component) => component.category === category.id && component.status !== "soon",
            ).map((component) => (
              <ComponentCard
                key={component.slug}
                component={component}
                design={ORDER[shown++ % ORDER.length] ?? "flat"}
              />
            ))}
          </div>
        </section>
      ))}

      <section className="pt-14">
        <h2 className="text-2xl font-medium tracking-tight">Coming next</h2>
        <p className="mt-1.5 text-fg-muted">
          {COMPONENTS.filter((component) => component.status === "soon")
            .map((component) => component.name)
            .join(" and ")}{" "}
          are planned, and not in the registry yet.
        </p>
      </section>
    </div>
  );
}
