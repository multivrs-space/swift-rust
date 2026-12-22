export type Language = "ts" | "js";
export type UiKit = "none" | "shadcn" | "swift-rust-ui";

export const DOCS_URL = "https://docs.multivrs.space";
export const UI_URL = "https://ui.multivrs.space";
export const REPO_URL = "https://github.com/multivrs-space/swift-rust";

export interface AppTemplate {
  projectName: string;
  language: Language;
  tailwind: boolean;
  ui: UiKit;
  /** Path of the home page as the user sees it, e.g. `src/app/page.tsx`. */
  pagePath: string;
}

const LINE_WIDTH = 100;

/** JSON laid out the way Biome formats it, so a new project passes its own lint. */
export function formatJson(value: unknown): string {
  const expanded = JSON.stringify(value, null, 2);
  const collapsed = expanded.replace(
    /^( *)((?:"(?:[^"\\]|\\.)*": )?)\[\n([^[\]{}]*?)\n *\]/gm,
    (match, indent: string, key: string, body: string) => {
      const line = `${indent}${key}[${body
        .split("\n")
        .map((item) => item.trim())
        .join(" ")}]`;
      return line.length < LINE_WIDTH ? line : match;
    },
  );
  return `${collapsed}\n`;
}

export function biomeConfig(): unknown {
  return {
    $schema: "./node_modules/@biomejs/biome/configuration_schema.json",
    vcs: { enabled: true, clientKind: "git", useIgnoreFile: true },
    files: { includes: ["**", "!.swift-rust", "!dist", "!.vercel"] },
    formatter: { enabled: true, indentStyle: "space", indentWidth: 2, lineWidth: LINE_WIDTH },
    linter: { enabled: true },
    css: { parser: { tailwindDirectives: true } },
  };
}

const COLORS: Array<[name: string, light: string, dark: string]> = [
  ["background", "#ffffff", "#0d0c0b"],
  ["foreground", "#1b1815", "#f2eee9"],
  ["muted", "#f4f2ef", "#1c1a18"],
  ["muted-foreground", "#6b645c", "#a39b92"],
  ["border", "#e4e0db", "#2d2a27"],
  ["ring", "#e4570f", "#ff8a3d"],
];

const UI_COLORS: Array<[name: string, light: string, dark: string]> = [
  ["card", "#ffffff", "#141312"],
  ["card-foreground", "#1b1815", "#f2eee9"],
  ["popover", "#ffffff", "#1a1817"],
  ["popover-foreground", "#1b1815", "#f2eee9"],
  ["primary", "#1b1815", "#f2eee9"],
  ["primary-foreground", "#ffffff", "#0d0c0b"],
  ["secondary", "#f0ede9", "#262320"],
  ["secondary-foreground", "#1b1815", "#f2eee9"],
  ["accent", "#f0ede9", "#262320"],
  ["accent-foreground", "#1b1815", "#f2eee9"],
  ["destructive", "#c62a1f", "#f4695e"],
  ["destructive-foreground", "#ffffff", "#1b0a08"],
  ["input", "#d6d1ca", "#3a3632"],
];

const colorVariables = (colors: typeof COLORS) =>
  colors.map(([name, light, dark]) => `  --${name}: light-dark(${light}, ${dark});`).join("\n");

const COLOR_SCHEME_RULES = `.light {
  color-scheme: light;
}

.dark {
  color-scheme: dark;
}`;

/** `globals.css`. Every color is one line holding its light and dark value. */
export function globalsCss({ tailwind, ui }: AppTemplate): string {
  if (!tailwind) return plainCss();
  const colors = ui === "none" ? COLORS : [...COLORS, ...UI_COLORS];
  const theme = colors.map(([name]) => `  --color-${name}: var(--${name});`).join("\n");
  const radius = ui === "none" ? "" : "\n  --radius: 0.5rem;";
  return `@import "tailwindcss";
${ui === "shadcn" ? '@import "tw-animate-css";\n' : ""}${ui === "swift-rust-ui" ? '@import "../components/ui/designs.css";\n' : ""}
@custom-variant dark {
  &:where(.dark, .dark *) {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    &:where(:root:not(.light), :root:not(.light) *) {
      @slot;
    }
  }
}

:root {
  color-scheme: light dark;

${colorVariables(colors)}${radius}
}

${COLOR_SCHEME_RULES}

@theme inline {
${theme}
  --font-sans: var(--font-geist);
  --font-mono: var(--font-geist-mono);
}

@layer base {
  * {
    border-color: var(--border);
  }

  body {
    background: var(--background);
    color: var(--foreground);
    font-family: var(--font-geist);
  }
}
`;
}

function plainCss(): string {
  return `:root {
  color-scheme: light dark;

${colorVariables(COLORS)}
}

${COLOR_SCHEME_RULES}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  min-height: 100vh;
  margin: 0;
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-geist);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

a {
  color: inherit;
  text-decoration: none;
}

a:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 3px;
}

code {
  font-family: var(--font-geist-mono);
  font-size: 0.9em;
}

.home {
  display: flex;
  flex-direction: column;
  justify-content: center;
  max-width: 36rem;
  min-height: 100vh;
  margin: 0 auto;
  padding: 4rem 1.5rem;
}

.home h1 {
  margin: 2rem 0 0;
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.home p {
  margin: 0.75rem 0 0;
  color: var(--muted-foreground);
}

.home p code {
  color: var(--foreground);
}

.home > a {
  margin-top: 2rem;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.home ul {
  margin: 2.5rem 0 0;
  padding: 0;
  border-top: 1px solid var(--border);
  list-style: none;
}

.home li a {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;
  justify-content: space-between;
  padding: 0.875rem 0;
  border-bottom: 1px solid var(--border);
}

.home li a:hover {
  border-color: var(--foreground);
}

.home li strong {
  font-weight: 500;
}

.home li span {
  color: var(--muted-foreground);
}
`;
}

export function layoutSource({ projectName, language, tailwind }: AppTemplate): string {
  const ts = language === "ts";
  const body = tailwind ? '<body className="flex min-h-screen flex-col antialiased">' : "<body>";
  return `${ts ? 'import type { ReactNode } from "react";\n' : ""}import { Geist, GeistMono } from "swift-rust/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: true });
const geistMono = GeistMono({ subsets: ["latin"], variable: true });

export const metadata = {
  title: { default: ${JSON.stringify(projectName)}, template: ${JSON.stringify(`%s | ${projectName}`)} },
  description: ${JSON.stringify(`${projectName}, built with swift-rust.`)},
};

export default function RootLayout({ children }${ts ? ": { children: ReactNode }" : ""}) {
  return (
    <html lang="en" className={\`\${geist.variable} \${geistMono.variable}\`}>
      ${body}{children}</body>
    </html>
  );
}
`;
}

function homeLinks(ui: UiKit): string {
  const links = [
    { href: `${DOCS_URL}/docs`, label: "Documentation", detail: "Routing, data and rendering" },
    ...(ui === "swift-rust-ui"
      ? [
          {
            href: `${UI_URL}/docs/components`,
            label: "Components",
            detail: "Add more with bunx @swift-rust/ui add",
          },
        ]
      : []),
    {
      href: `${DOCS_URL}/docs/getting-started/deploying`,
      label: "Deploy",
      detail: "Put this app on Multivrs",
    },
  ];
  const items = links
    .map(
      ({ href, label, detail }) => `  {
    href: ${JSON.stringify(href)},
    label: ${JSON.stringify(label)},
    detail: ${JSON.stringify(detail)},
  },`,
    )
    .join("\n");
  return `const LINKS = [\n${items}\n];\n`;
}

export function homePageSource({ projectName, tailwind, ui, pagePath }: AppTemplate): string {
  const name = JSON.stringify(projectName);
  if (!tailwind) {
    return `${homeLinks(ui)}
export default function Home() {
  return (
    <main className="home">
      <img src="/favicon.svg" width={40} height={40} alt="" />
      <h1>{${name}}</h1>
      <p>
        Edit <code>${pagePath}</code> and save.
      </p>
      <ul>
        {LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href}>
              <strong>{link.label}</strong>
              <span>{link.detail}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
  }
  const withKit = ui !== "none";
  const button =
    ui === "shadcn"
      ? `        <a href="${DOCS_URL}/docs" className={buttonVariants()}>
          Read the docs
        </a>
        <a
          href="${REPO_URL}"
          className={buttonVariants({ variant: "outline" })}
        >
          View on GitHub
        </a>`
      : `        <Button asChild>
          <a href="${DOCS_URL}/docs">Read the docs</a>
        </Button>
        <Button asChild variant="outline">
          <a href="${UI_URL}/docs/components">Browse components</a>
        </Button>`;
  const imports = !withKit
    ? ""
    : `import { ${ui === "shadcn" ? "buttonVariants" : "Button"} } from "@/components/ui/button";\n\n`;
  const actions = withKit
    ? `      <div className="mt-8 flex flex-wrap gap-3">\n${button}\n      </div>\n`
    : "";
  return `${imports}${homeLinks(ui)}
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-16">
      <img src="/favicon.svg" width={40} height={40} alt="" />
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">{${name}}</h1>
      <p className="mt-3 text-muted-foreground">
        Edit <code className="font-mono text-foreground">${pagePath}</code> and save.
      </p>
${actions}      <ul className="mt-10 border-t">
        {LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="flex flex-wrap justify-between gap-x-4 border-b py-3.5 hover:border-foreground"
            >
              <span className="font-medium">{link.label}</span>
              <span className="text-muted-foreground">{link.detail}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
`;
}

export function notFoundSource({ tailwind }: AppTemplate): string {
  if (!tailwind) {
    return `export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="home">
      <h1>Page not found</h1>
      <p>Nothing lives at this address.</p>
      <a href="/">Go to the home page</a>
    </main>
  );
}
`;
  }
  return `export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted-foreground">Nothing lives at this address.</p>
      <a href="/" className="mt-8 underline underline-offset-4">
        Go to the home page
      </a>
    </main>
  );
}
`;
}

export const GLOBAL_TYPES = `/// <reference types="swift-rust/env" />

declare module "*.css";
`;
