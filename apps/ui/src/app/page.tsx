import { CommandTabs } from "@/components/site/command-tabs";
import { SCENES } from "@/components/site/scenes";
import { Stage } from "@/components/site/stage";
import { LinkButton } from "@/components/ui/link-button";
import { COMPONENT_COUNTS } from "@/lib/components";
import { DESIGN_LIST } from "@/lib/designs";

const WALL = [
  "glass",
  "clay",
  "brutal",
  "glow",
  "retro",
  "3d",
  "gradient",
  "sketch",
  "neo",
  "terminal",
  "soft",
  "flat",
];

export default function Home() {
  return (
    <div className="px-4 sm:px-6">
      <section className="grid gap-10 pb-14 pt-16 sm:pt-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <h1 className="text-balance text-6xl font-medium leading-[0.95] tracking-[-0.055em] sm:text-7xl xl:text-8xl">
          One set of components. Twelve ways to look.
        </h1>
        <div className="grid gap-6 lg:justify-self-end">
          <p className="max-w-md text-lg leading-relaxed text-fg-muted">
            {COMPONENT_COUNTS.available} components for swift-rust and Tailwind v4. The code is
            copied into your app, and one class changes the style of a button or a whole page.
          </p>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/docs/components" size="lg" arrow="forward">
              Browse components
            </LinkButton>
            <LinkButton href="/docs/installation" size="lg" variant="secondary">
              Install
            </LinkButton>
          </div>
        </div>
      </section>

      <section aria-label="The twelve styles" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {WALL.map((id, index) => {
          const design = DESIGN_LIST.find((entry) => entry.id === id);
          const Scene = SCENES[index % SCENES.length];
          if (!design || !Scene) return null;
          return (
            <figure key={id} className="rounded-[2rem] bg-surface p-1.5">
              <Stage
                design={design.id}
                className="grid min-h-80 place-items-center overflow-hidden rounded-[1.6rem] p-6"
              >
                <Scene />
              </Stage>
              <figcaption className="flex items-baseline justify-between gap-4 px-4 pb-3.5 pt-3.5">
                <span className="font-medium">{design.name}</span>
                <span className="text-right text-sm text-fg-muted">{design.description}</span>
              </figcaption>
            </figure>
          );
        })}
      </section>

      <section className="grid gap-10 py-24 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="max-w-lg text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
            Add one and change every line.
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg-muted">
            The command copies the file into your project, with the files it needs. There is no
            package to update, and nothing you cannot edit.
          </p>
        </div>
        <CommandTabs command="@swift-rust/ui add navbar link-button" />
      </section>

      <footer className="flex flex-wrap justify-between gap-3 border-t border-border py-8 text-sm text-fg-muted">
        <span>swift-rust ui</span>
        <a
          className="transition-colors hover:text-fg"
          href="https://github.com/multivrs-space/swift-rust"
        >
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
