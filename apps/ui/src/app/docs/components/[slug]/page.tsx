import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CommandTabs } from "@/components/site/command-tabs";
import { DocPager, InlineCode } from "@/components/site/doc";
import { ExampleCode } from "@/components/site/example-code";
import { OnThisPage, type TocItem } from "@/components/site/on-this-page";
import { type ComponentPart, PropsTable } from "@/components/site/props-table";
import { OnStage, Stage } from "@/components/site/stage";
import { StyleSwitcher } from "@/components/site/style-switcher";
import { CodeBlock } from "@/components/ui/code-block";
import { EXAMPLES } from "@/examples";
import { MORE_EXAMPLES } from "@/examples/more";
import { COMPONENT_DOCS } from "@/lib/component-docs";
import COMPONENT_PROPS from "@/lib/component-props.json";
import { COMPONENT_USAGE, usageCode } from "@/lib/component-usage";
import { ALL_COMPONENTS, CATEGORIES } from "@/lib/components";
import { splitExamples } from "@/lib/split-examples";

export function generateStaticParams() {
  return ALL_COMPONENTS.map((component) => ({ slug: component.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const entry = ALL_COMPONENTS.find((c) => c.slug === params.slug);
  return {
    title: entry ? entry.name : "Component",
    description: entry ? COMPONENT_DOCS[entry.slug]?.description : undefined,
  };
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 pt-12">
      <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Text where words between backticks are code. */
function WithCode({ text }: { text: string }) {
  return text
    .split("`")
    .map((part, at) => (at % 2 ? <InlineCode key={part}>{part}</InlineCode> : part));
}

function Preview({
  slug,
  code,
  fill = false,
  children,
}: {
  slug: string;
  /** The example is a surface of its own, so it covers the stage. */
  fill?: boolean;
  code: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <Stage
        className={`flex min-h-64 items-center justify-center rounded-3xl ${fill ? "overflow-hidden" : "p-4 sm:p-12"}`}
      >
        <OnStage slug={slug}>{children}</OnStage>
      </Stage>
      <ExampleCode code={code} />
      {code.includes("lucide-react") && (
        <p className="text-sm text-fg-muted">
          The icons come from lucide-react. If you don't have it, run{" "}
          <InlineCode>bun add lucide-react</InlineCode>.
        </p>
      )}
    </div>
  );
}

export default function ComponentPage({ params }: { params: { slug: string } }) {
  const slug = params.slug;
  const index = ALL_COMPONENTS.findIndex((c) => c.slug === slug);
  const entry = ALL_COMPONENTS[index];

  if (!entry) {
    return (
      <article className="max-w-3xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Not found</h1>
        <p className="mt-3 text-fg-muted">
          No component named “{slug}”.{" "}
          <a className="text-accent hover:underline" href="/docs/components">
            Back to components →
          </a>
        </p>
      </article>
    );
  }

  const doc = COMPONENT_DOCS[slug];
  const isBackground = entry.category === "backgrounds";
  const usage = COMPONENT_USAGE[slug];
  const installable = entry.status === "featured" || entry.status === "available";
  const description =
    doc?.description ??
    (installable
      ? `${entry.name} ships in the @swift-rust/ui registry. Add it with the CLI.`
      : entry.original
        ? `${entry.name} is a swift-rust ui original — in active development.`
        : `${entry.name} is on the roadmap — it isn't in the registry yet.`);

  const prev = ALL_COMPONENTS[index - 1];
  const next = ALL_COMPONENTS[index + 1];

  const Example = EXAMPLES[slug];
  const read = (path: string) => readFileSync(join(process.cwd(), "src/examples", path), "utf8");
  const more = MORE_EXAMPLES[slug] ? splitExamples(read(`more/${slug}.tsx`)) : [];
  const parts: ComponentPart[] = (COMPONENT_PROPS as Record<string, ComponentPart[]>)[slug] ?? [];

  const toc: TocItem[] = [];
  if (Example) toc.push({ id: "example", label: "Example" });
  if (installable) toc.push({ id: "installation", label: "Installation" });
  if (usage) toc.push({ id: "usage", label: "Usage" });
  if (doc?.composition) toc.push({ id: "composition", label: "Composition" });
  if (more.length > 0) {
    toc.push({ id: "examples", label: "More examples" });
    for (const example of more) toc.push({ id: example.id, label: example.title, depth: 1 });
  }
  if (parts.length > 0) toc.push({ id: "props", label: "Props" });
  if (doc?.accessibility) toc.push({ id: "accessibility", label: "Accessibility" });

  return (
    <div className="grid w-full gap-12 xl:grid-cols-[minmax(0,1fr)_12rem]">
      <article id="playground" className="mx-auto w-full min-w-0 max-w-4xl">
        <div className="mb-6 flex items-center gap-2 text-sm text-fg-subtle">
          <a href="/docs/components" className="hover:text-fg">
            Components
          </a>
          <span aria-hidden>/</span>
          <a href={`/docs/components#${entry.category}`} className="hover:text-fg">
            {CATEGORIES.find((category) => category.id === entry.category)?.name}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-medium tracking-[-0.04em] sm:text-5xl">{entry.name}</h1>
          {entry.original && entry.status !== "soon" && (
            <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-fg-muted">New</span>
          )}
          {entry.status === "soon" && (
            <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-fg-muted">Soon</span>
          )}
        </div>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">
          {description}
        </p>

        {Example && !isBackground && (
          <div className="sticky top-20 z-20 mt-8 before:absolute before:inset-x-0 before:-top-8 before:h-8 before:bg-bg">
            <StyleSwitcher scope="#playground" />
          </div>
        )}

        {Example && (
          <Section id="example" title="Example">
            <Preview slug={slug} fill={isBackground} code={read(`${slug}.tsx`)}>
              <Example />
            </Preview>
            {!isBackground && (
              <p className="mt-4 text-sm leading-relaxed text-fg-muted">
                Pick a style at the top to see every example in it. The code changes too.{" "}
                <a className="text-fg underline underline-offset-4" href="/docs/theming#styles">
                  How styles work
                </a>
              </p>
            )}
          </Section>
        )}

        {installable && (
          <Section id="installation" title="Installation">
            <CommandTabs command={`@swift-rust/ui add ${slug}`} />
          </Section>
        )}

        {usage && (
          <Section id="usage" title="Usage">
            <p className="mb-5 max-w-2xl leading-relaxed text-fg-muted">
              <WithCode text={usage.when} />
            </p>
            <CodeBlock code={usageCode(slug)} language="tsx" />
          </Section>
        )}

        {doc?.composition && (
          <Section id="composition" title="Composition">
            <p className="mb-5 max-w-2xl leading-relaxed text-fg-muted">
              How the parts fit inside each other. Leave out the ones you don't need.
            </p>
            <CodeBlock code={doc.composition} language="text" />
          </Section>
        )}

        {more.length > 0 && (
          <Section id="examples" title="More examples">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
              {more.map((example) => {
                const Shown = MORE_EXAMPLES[slug]?.[example.name];
                return (
                  Shown && (
                    <section key={example.id} id={example.id} className="scroll-mt-40">
                      <h3 className="text-lg font-medium tracking-tight">{example.title}</h3>
                      <p className="mt-2 mb-5 max-w-2xl leading-relaxed text-fg-muted">
                        <WithCode text={example.description} />
                      </p>
                      <Preview slug={slug} fill={isBackground} code={example.code}>
                        <Shown />
                      </Preview>
                    </section>
                  )
                );
              })}
            </div>
          </Section>
        )}

        {parts.length > 0 && (
          <Section id="props" title="Props">
            <PropsTable parts={parts} />
          </Section>
        )}

        {doc?.accessibility && (
          <Section id="accessibility" title="Accessibility">
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-fg-muted marker:text-fg-subtle">
              {doc.accessibility.map((note) => (
                <li key={note}>
                  <WithCode text={note} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        {!installable && (
          <p className="mt-8 text-fg-muted">
            {entry.original
              ? "This original is in active development — check back soon."
              : "Not in the registry yet."}
          </p>
        )}

        <DocPager
          prev={
            prev
              ? { href: `/docs/components/${prev.slug}`, label: prev.name }
              : { href: "/docs/components", label: "All components" }
          }
          next={next ? { href: `/docs/components/${next.slug}`, label: next.name } : undefined}
        />
      </article>

      <aside className="hidden xl:block">
        <OnThisPage items={toc} />
      </aside>
    </div>
  );
}
