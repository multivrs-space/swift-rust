import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "swift-rust";
import { ChartPicker } from "@/components/site/chart-picker";
import { CommandTabs } from "@/components/site/command-tabs";
import { Stage } from "@/components/site/stage";
import { StyleSwitcher } from "@/components/site/style-switcher";
import { MORE_EXAMPLES } from "@/examples/more";
import { splitExamples } from "@/lib/split-examples";

export const metadata: Metadata = {
  title: "Charts",
  description: "Eight types of chart in 24 variants. Say what you want to show, and copy the code.",
};

const WIDE = new Set(["Stacked", "Horizontal", "Bubbles", "Dots"]);

export default function ChartsPage() {
  const examples = splitExamples(
    readFileSync(join(process.cwd(), "src/examples/more/chart.tsx"), "utf8"),
  );
  return (
    <div id="charts">
      <header className="grid items-end gap-5 pb-8 lg:grid-cols-2">
        <h1 className="text-5xl font-medium tracking-[-0.045em] sm:text-6xl">Charts</h1>
        <p className="max-w-lg text-lg leading-relaxed text-fg-muted lg:justify-self-end">
          What do you want to show? Pick it from the list, choose a variant, and copy the code. It
          is all one component, and it needs no chart library.
        </p>
      </header>

      <div className="sticky top-14 z-30 -mx-2 mb-4 bg-bg/90 px-2 py-2 backdrop-blur-md">
        <StyleSwitcher scope="#charts" />
      </div>

      <ChartPicker />

      <section className="pt-16">
        <h2 className="text-2xl font-medium tracking-tight">Add it to your app</h2>
        <div className="mt-4 max-w-3xl">
          <CommandTabs command="@swift-rust/ui add chart card" />
        </div>
      </section>

      <section className="pt-16">
        <h2 className="text-2xl font-medium tracking-tight">Every example</h2>
        <p className="mt-1.5 max-w-2xl text-fg-muted">
          Point at a chart to read it, click a name to hide it, and drag across a line to compare
          two points. Each has its code on the{" "}
          <a className="text-fg underline underline-offset-4" href="/docs/components/chart">
            Chart page
          </a>
          .
        </p>
        <div className="mt-6 grid grid-flow-dense gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {examples.map((example) => {
            const Shown = MORE_EXAMPLES.chart?.[example.name];
            return (
              Shown && (
                <article
                  key={example.id}
                  className={`flex min-w-0 flex-col ${WIDE.has(example.name) ? "2xl:col-span-2" : ""}`}
                >
                  <Stage className="flex flex-1 items-center justify-center rounded-3xl p-4 sm:p-8">
                    <Shown />
                  </Stage>
                  <h3 className="flex items-center justify-between gap-4 px-2 pt-3 pb-2">
                    <span className="font-medium">{example.title}</span>
                    <a
                      href={`/docs/components/chart#${example.id}`}
                      className="shrink-0 rounded-lg bg-surface px-3 py-1.5 text-sm text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      Code
                      <span className="sr-only"> for {example.title}</span>
                    </a>
                  </h3>
                </article>
              )
            );
          })}
        </div>
      </section>
    </div>
  );
}
