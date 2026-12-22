import type { Metadata } from "swift-rust";
import {
  BebasNeue,
  BricolageGrotesque,
  Caveat,
  Cinzel,
  DmSans,
  DmSerifDisplay,
  Figtree,
  FiraCode,
  Geist,
  GeistMono,
  IbmPlexMono,
  IbmPlexSans,
  IbmPlexSerif,
  Inter,
  JetbrainsMono,
  Lora,
  Manrope,
  Outfit,
  PlayfairDisplay,
  PlusJakartaSans,
  Poppins,
  Roboto,
  Sora,
  SourceCodePro,
  SpaceGrotesk,
} from "swift-rust/font/google";
import { FontStudio } from "@/components/font-studio";

export const metadata: Metadata = { title: "Fonts" };

type Factory = (opts?: { variable?: boolean }) => {
  className: string;
  style: Record<string, string>;
  variable?: string;
};

type FeaturedFont = {
  name: string;
  importName: string;
  factory: Factory;
  category: "Sans" | "Serif" | "Mono" | "Display" | "Script";
  blurb: string;
};

const FEATURED: FeaturedFont[] = [
  { name: "Geist", importName: "Geist", factory: Geist as Factory, category: "Sans", blurb: "Default UI sans, by Vercel" },
  { name: "Geist Mono", importName: "GeistMono", factory: GeistMono as Factory, category: "Mono", blurb: "Default monospace, by Vercel" },
  { name: "Inter", importName: "Inter", factory: Inter as Factory, category: "Sans", blurb: "Designed for screens" },
  { name: "Roboto", importName: "Roboto", factory: Roboto as Factory, category: "Sans", blurb: "Modern, friendly, versatile" },
  { name: "Poppins", importName: "Poppins", factory: Poppins as Factory, category: "Sans", blurb: "Geometric, warm heart" },
  { name: "Manrope", importName: "Manrope", factory: Manrope as Factory, category: "Sans", blurb: "Clean for editorial" },
  { name: "IBM Plex Sans", importName: "IbmPlexSans", factory: IbmPlexSans as Factory, category: "Sans", blurb: "Corporate with character" },
  { name: "Space Grotesk", importName: "SpaceGrotesk", factory: SpaceGrotesk as Factory, category: "Sans", blurb: "Quirky display" },
  { name: "Plus Jakarta Sans", importName: "PlusJakartaSans", factory: PlusJakartaSans as Factory, category: "Sans", blurb: "Elegant, modern" },
  { name: "Outfit", importName: "Outfit", factory: Outfit as Factory, category: "Sans", blurb: "Geometric branding" },
  { name: "Figtree", importName: "Figtree", factory: Figtree as Factory, category: "Sans", blurb: "Friendly, approachable" },
  { name: "Sora", importName: "Sora", factory: Sora as Factory, category: "Sans", blurb: "Made for UI" },
  { name: "DM Sans", importName: "DmSans", factory: DmSans as Factory, category: "Sans", blurb: "Low-contrast geometric" },
  { name: "Playfair Display", importName: "PlayfairDisplay", factory: PlayfairDisplay as Factory, category: "Serif", blurb: "Editorial elegance" },
  { name: "Lora", importName: "Lora", factory: Lora as Factory, category: "Serif", blurb: "Balanced for the screen" },
  { name: "DM Serif Display", importName: "DmSerifDisplay", factory: DmSerifDisplay as Factory, category: "Serif", blurb: "Editorial display" },
  { name: "IBM Plex Serif", importName: "IbmPlexSerif", factory: IbmPlexSerif as Factory, category: "Serif", blurb: "Corporate serif" },
  { name: "JetBrains Mono", importName: "JetbrainsMono", factory: JetbrainsMono as Factory, category: "Mono", blurb: "Code editor default" },
  { name: "Fira Code", importName: "FiraCode", factory: FiraCode as Factory, category: "Mono", blurb: "Monospace ligatures" },
  { name: "Source Code Pro", importName: "SourceCodePro", factory: SourceCodePro as Factory, category: "Mono", blurb: "Adobe monospace" },
  { name: "IBM Plex Mono", importName: "IbmPlexMono", factory: IbmPlexMono as Factory, category: "Mono", blurb: "Corporate mono" },
  { name: "Bricolage Grotesque", importName: "BricolageGrotesque", factory: BricolageGrotesque as Factory, category: "Display", blurb: "Bold contemporary" },
  { name: "Bebas Neue", importName: "BebasNeue", factory: BebasNeue as Factory, category: "Display", blurb: "All-caps display" },
  { name: "Cinzel", importName: "Cinzel", factory: Cinzel as Factory, category: "Display", blurb: "Roman capitals" },
  { name: "Caveat", importName: "Caveat", factory: Caveat as Factory, category: "Script", blurb: "Casual handwriting" },
];

const FEATURED_GROUPS: ReadonlyArray<{ name: string; fonts: FeaturedFont[] }> = [
  { name: "Sans-serif", fonts: FEATURED.filter((f) => f.category === "Sans") },
  { name: "Serif", fonts: FEATURED.filter((f) => f.category === "Serif") },
  { name: "Monospace", fonts: FEATURED.filter((f) => f.category === "Mono") },
  { name: "Display & script", fonts: FEATURED.filter((f) => f.category === "Display" || f.category === "Script") },
];

export default function FontsPage() {
  return (
    <div className="container-page py-16 sm:py-20">
      <header className="mx-auto max-w-3xl text-center">
        <div className="badge badge-accent mb-5 inline-flex">
          <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-current" />
          Typography
        </div>
        <h1 className="text-balance text-5xl font-semibold tracking-tight text-fg sm:text-6xl">
          Every font, every weight,
          <br />
          live in your browser.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-fg-muted">
          2,071 Google fonts, all available as on-demand imports, plus any font file of your own. Pick a
          font, see it in action, and copy the import statement into your project.
        </p>
        <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { v: "2,071", l: "Google fonts" },
            { v: "any", l: "Your own files" },
            { v: "0", l: "Requests to Google" },
            { v: "auto", l: "Subsetting" },
          ].map((s) => (
            <div
              key={s.l}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <dt className="font-mono text-2xl font-semibold text-fg">{s.v}</dt>
              <dd className="mt-1 text-xs uppercase tracking-wider text-fg-subtle">
                {s.l}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="mt-20">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-fg">
            Live preview
          </h2>
          <span className="text-sm text-fg-muted">
            Type a name to load any of the 2,071 Google fonts.
          </span>
        </div>
        <FontStudio />
      </section>

      <section className="mt-24">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-fg">
            Featured Google fonts
          </h2>
          <span className="text-sm text-fg-muted">
            25 of 2,071 — every one ships the same way.
          </span>
        </div>
        <p className="mb-8 max-w-2xl text-fg-muted">
          These are the fonts most teams reach for. Use the search above to preview any of the
          remaining 2,046.
        </p>
        {FEATURED_GROUPS.map((group) => (
          <div key={group.name} className="mb-10">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-subtle">
              {group.name}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.fonts.map((f) => {
                const font = f.factory();
                return (
                  <div
                    key={f.name}
                    className="group flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong"
                    style={font.style}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-sm font-medium text-fg">{f.name}</h4>
                      <span className="text-xs text-fg-subtle">{f.blurb}</span>
                    </div>
                    <div className="truncate text-2xl text-fg">Beautiful type</div>
                    <code className="mt-auto truncate font-mono text-[11px] text-fg-muted" style={{ fontFamily: "ui-monospace, monospace" }}>
                      import {"{ "}{f.importName}{" }"} from &quot;swift-rust/font/google&quot;
                    </code>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-24">
        <h2 className="mb-2 text-2xl font-semibold tracking-tight text-fg">
          How to use
        </h2>
        <p className="mb-8 max-w-2xl text-fg-muted">
          Two patterns cover almost every case. Drop them into your{" "}
          <code className="font-mono text-xs">app/layout.tsx</code> and you&apos;re shipping.
        </p>
        <div className="space-y-6">
          <CodeBlock
            filename="app/layout.tsx"
            caption="Google fonts · one import, one variable, the whole tree gets it"
            code={`import { Geist, GeistMono } from "swift-rust/font/google";

const geist = Geist({ subsets: ["latin"], display: "swap", variable: true });
const geistMono = GeistMono({ subsets: ["latin"], display: "swap", variable: true });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={\`\${geist.variable} \${geistMono.variable}\`}>
      <body className={geist.className}>{children}</body>
    </html>
  );
}`}
          />
          <CodeBlock
            filename="app/fonts.ts"
            caption="Local fonts · point at a file, get a CSS class back"
            code={`import { localFont } from "swift-rust/font/local";

const heading = localFont({
  src: "./fonts/Heading-Bold.woff2",
  weight: "700",
  display: "swap",
  variable: true,
});

export { heading };`}
          />
        </div>
      </section>
    </div>
  );
}

function CodeBlock({
  filename,
  caption,
  code,
}: {
  filename: string;
  caption: string;
  code: string;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border bg-surface-2 px-4 py-2.5">
        <span className="font-mono text-xs text-fg-muted">{filename}</span>
        <span className="text-xs text-fg-subtle">{caption}</span>
      </div>
      <pre className="overflow-x-auto bg-bg p-5 font-mono text-xs leading-relaxed text-fg">
        <code>{code}</code>
      </pre>
    </div>
  );
}
