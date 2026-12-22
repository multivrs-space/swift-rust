import type { Metadata } from "swift-rust";
import { Code, DocH2, DocHeader, DocP, DocPager, InlineCode } from "@/components/site/doc";
import { OnThisPage } from "@/components/site/on-this-page";
import { Stage } from "@/components/site/stage";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { DESIGN_LIST } from "@/lib/designs";
import { THEME_COLOURS, THEME_CSS, THEME_TOKENS, variables } from "@/lib/theme-tokens";

export const metadata: Metadata = {
  title: "Theming and styles",
  description: "Change the colours, corners and style of every component from one stylesheet.",
};

const TOC = [
  { id: "how", label: "How colours work" },
  { id: "tokens", label: "Every colour" },
  { id: "main-colour", label: "Change the main colour" },
  { id: "dark", label: "Light and dark" },
  { id: "new-colour", label: "Add a colour" },
  { id: "corners", label: "Corners" },
  { id: "one-part", label: "Change one part only" },
  { id: "styles", label: "Styles" },
  { id: "own-style", label: "Your own style" },
  { id: "charts", label: "Chart colours" },
  { id: "stylesheet", label: "The whole stylesheet" },
];

function Swatch({ colour }: { colour: string }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs">
      <span
        aria-hidden
        className="size-5 rounded-md ring-1 ring-fg/15 ring-inset"
        style={{ background: colour }}
      />
      {colour}
    </span>
  );
}

export default function ThemingPage() {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-12 xl:grid-cols-[minmax(0,1fr)_12rem]">
      <article className="mx-auto w-full min-w-0 max-w-4xl">
        <DocHeader
          title="Theming and styles"
          lead="Every component takes its colours from one stylesheet. Change a colour there, and it changes everywhere, in light and dark."
        />

        <DocH2 id="how">How colours work</DocH2>
        <DocP>
          A colour is named after its job, not its look. A button asks for{" "}
          <InlineCode>primary</InlineCode>, and your stylesheet decides what that is. Most colours
          come in pairs: the plain name is the surface, and the one ending in{" "}
          <InlineCode>-foreground</InlineCode> is the text on it.
        </DocP>
        <Code>{`<div className="bg-primary text-primary-foreground">Readable in every theme</div>`}</Code>
        <DocP>
          Each one takes two lines in <InlineCode>globals.css</InlineCode>: the colour itself, and a
          line that turns it into classes such as <InlineCode>bg-primary</InlineCode>.
        </DocP>
        <CodeBlock
          className="mt-4"
          language="css"
          code={`:root {
  --primary: light-dark(#1b1815, #f2eee9);
}

@theme inline {
  --color-primary: var(--primary);
}`}
        />

        <DocH2 id="tokens">Every colour</DocH2>
        <DocP>
          These are the ones a new project starts with. When you change a surface, change its text
          colour too, and check that you can still read it.
        </DocP>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a table that scrolls sideways must be reachable by keyboard */}
        <section aria-label="Every colour" tabIndex={0} className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="text-xs text-fg-muted">
              <tr className="border-b border-border">
                {["Name", "What it colours", "Where you see it", "Light", "Dark"].map((heading) => (
                  <th key={heading} scope="col" className="py-2 pr-4 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {THEME_TOKENS.map((token) => (
                <tr key={token.name} className="border-b border-border align-top">
                  <th scope="row" className="py-3 pr-4 font-mono text-xs font-medium">
                    {token.name}
                  </th>
                  <td className="py-3 pr-4">{token.use}</td>
                  <td className="py-3 pr-4 text-fg-muted">{token.where}</td>
                  <td className="py-3 pr-4">
                    <Swatch colour={token.light} />
                  </td>
                  <td className="py-3">
                    <Swatch colour={token.dark} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <DocH2 id="main-colour">Change the main colour</DocH2>
        <DocP>
          Three lines are enough to make it yours. Copy one of these over the lines with the same
          names, or use your own colours.
        </DocP>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
          {THEME_COLOURS.map((theme) => (
            <div key={theme.name} className="rounded-2xl bg-surface p-1.5">
              <div className="grid grid-cols-2 gap-1.5">
                {([1, 2] as const).map((side) => (
                  <div
                    key={side}
                    className="grid h-24 place-items-center rounded-xl"
                    style={{ background: side === 1 ? "#ffffff" : "#0d0c0b" }}
                  >
                    <span
                      className="rounded-md px-4 py-2 text-sm font-medium"
                      style={{
                        background: theme.tokens[0]?.[side],
                        color: theme.tokens[1]?.[side],
                      }}
                    >
                      {theme.name}
                    </span>
                  </div>
                ))}
              </div>
              <CodeBlock
                className="mt-1.5"
                language="css"
                code={variables(theme.tokens).replace(/^ {2}/gm, "")}
              />
            </div>
          ))}
        </div>

        <DocH2 id="dark">Light and dark</DocH2>
        <DocP>
          <InlineCode>light-dark()</InlineCode> holds both colours in one line: the first for light,
          the second for dark. The page follows the visitor's own setting. To choose for them, put{" "}
          <InlineCode>light</InlineCode> or <InlineCode>dark</InlineCode> on the{" "}
          <InlineCode>html</InlineCode> element.
        </DocP>
        <Code>{`document.documentElement.classList.add("dark");`}</Code>
        <DocP>
          In your own components, use the colour names above and dark works by itself. For anything
          else, there is <InlineCode>dark:</InlineCode>.
        </DocP>
        <Code>{`<img className="opacity-100 dark:opacity-80" src="/map.png" alt="Map" />`}</Code>

        <DocH2 id="new-colour">Add a colour</DocH2>
        <DocP>
          Add the pair to <InlineCode>:root</InlineCode> and to{" "}
          <InlineCode>@theme inline</InlineCode>. This one is for special offers.
        </DocP>
        <CodeBlock
          className="mt-4"
          language="css"
          filename="globals.css"
          code={`:root {
  --offer: light-dark(#fde68a, #78350f);
  --offer-foreground: light-dark(#451a03, #fef3c7);
}

@theme inline {
  --color-offer: var(--offer);
  --color-offer-foreground: var(--offer-foreground);
}`}
        />
        <DocP>The classes are there at once, on components and on your own elements:</DocP>
        <Code>{`<Badge className="bg-offer text-offer-foreground">Half price</Badge>`}</Code>

        <DocH2 id="corners">Corners</DocH2>
        <DocP>
          Components use the corner sizes that come with Tailwind. Set them in{" "}
          <InlineCode>@theme</InlineCode> to make everything rounder or sharper.
        </DocP>
        <CodeBlock
          className="mt-4"
          language="css"
          code={`@theme {
  --radius-sm: 0.375rem; /* small marks */
  --radius-md: 0.625rem; /* menu items and small buttons */
  --radius-lg: 0.875rem; /* buttons, inputs, alerts and menus */
  --radius-xl: 1.25rem; /* cards */
}`}
        />

        <DocH2 id="one-part">Change one part only</DocH2>
        <DocP>
          Set a colour on any element to change it for everything inside. Here the footer is always
          dark, with its own main colour.
        </DocP>
        <Code>{`<footer
  className="dark bg-background text-foreground"
  style={{ "--primary": "#ff9f6b", "--primary-foreground": "#2b0f02" } as React.CSSProperties}
>
  <Button>Write to us</Button>
</footer>`}</Code>
        <DocP>
          For a single component, <InlineCode>className</InlineCode> wins over its own classes. The
          file is in your project as well, so you can edit it.
        </DocP>
        <Code>{`<Button className="rounded-full px-8">Book a table</Button>`}</Code>

        <DocH2 id="styles">Styles</DocH2>
        <DocP>
          Every component follows twelve built-in styles. The CLI copies them to{" "}
          <InlineCode>components/ui/designs.css</InlineCode> and imports that file from your
          stylesheet. Put a class on one component, or on anything around it:
        </DocP>
        <Code>{`<Button design="glass">Save</Button>

<main className="design-brutal">
  {/* Everything in here is brutal, dialogs and menus too. */}
</main>`}</Code>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {DESIGN_LIST.map((design) => (
            <div key={design.id} className="rounded-2xl bg-surface p-1.5">
              <Stage design={design.id} className="grid h-28 place-items-center rounded-xl">
                <Button>Save</Button>
              </Stage>
              <p className="px-2.5 pb-2 pt-2.5 font-mono text-xs text-fg-muted">
                design-{design.id}
              </p>
            </div>
          ))}
        </div>
        <DocP>
          Glass blurs what is behind it, so put it over a photo or a colour. Glow, gradient and
          terminal are at their best on a dark page.
        </DocP>
        <DocH2 id="own-style">Your own style</DocH2>
        <DocP>
          A style is a list of variables. Add a class to <InlineCode>designs.css</InlineCode> and
          set the ones you want to change; the rest keep their defaults, which are listed at the top
          of the file.
        </DocP>
        <Code>{`.design-mint {
  --d-accent: #0f766e;
  --d-on-accent: #fff;
  --d-radius: 999px;
  --d-radius-card: 2rem;
  --d-card-line: transparent;
  --d-card-shadow: 0 20px 40px -24px rgb(0 0 0 / 0.4);
}`}</Code>
        <DocP>
          Add its name to <InlineCode>design.ts</InlineCode> to use it in the{" "}
          <InlineCode>design</InlineCode> prop as well.
        </DocP>
        <DocH2 id="charts">Chart colours</DocH2>
        <DocP>
          Charts take their colours in order from <InlineCode>--chart-1</InlineCode> to{" "}
          <InlineCode>--chart-8</InlineCode>. Leave them out to use the built-in set, which people
          with colour blindness can tell apart. Some styles have a set of their own.
        </DocP>
        <Code>{`:root {
  --chart-1: light-dark(#0f766e, #2dd4bf);
  --chart-2: light-dark(#c2410c, #fb923c);
}`}</Code>

        <DocH2 id="stylesheet">The whole stylesheet</DocH2>
        <DocP>
          A new project already has this. In an existing one, put it in{" "}
          <InlineCode>src/app/globals.css</InlineCode> before you add components.
        </DocP>
        <CodeBlock className="mt-4" language="css" filename="globals.css" code={THEME_CSS} />

        <DocPager
          prev={{ href: "/docs/installation", label: "Installation" }}
          next={{ href: "/docs/cli", label: "CLI" }}
        />
      </article>
      <aside className="hidden xl:block">
        <OnThisPage items={TOC} />
      </aside>
    </div>
  );
}
