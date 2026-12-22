import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const REGISTRY = join(import.meta.dir, "..", "registry", "components");

const CSS = readFileSync(join(REGISTRY, "designs.css"), "utf8");
const DESIGNS =
  readFileSync(join(REGISTRY, "design.ts"), "utf8")
    .match(/DESIGNS = \[(.*?)\]/s)?.[1]
    ?.match(/[\w]+/g) ?? [];

// Purely presentational components must NOT carry 'use client'. Under swift-rust's
// SSR + islands model, a 'use client' component used directly in a server page is
// wrapped as an island and its children don't cross the boundary — hydration then
// wipes the children (an Alert rendered empty). Static SSR keeps children and ships
// zero JS. Only genuinely stateful components (accordion: useState/context) opt in.
const PRESENTATIONAL = ["button", "card", "input", "label", "avatar", "alert"] as const;
const STATEFUL = ["accordion", "avatar-image"] as const;

describe("registry components", () => {
  const files = readdirSync(REGISTRY).filter((f) => f.endsWith(".tsx"));
  const firstLine = (slug: string) =>
    readFileSync(join(REGISTRY, `${slug}.tsx`), "utf8")
      .split("\n")[0]
      ?.trim();

  test("presentational components are server-renderable (no 'use client')", () => {
    for (const slug of PRESENTATIONAL) {
      expect({ slug, directive: firstLine(slug) }).not.toEqual({
        slug,
        directive: '"use client";',
      });
    }
  });

  test("stateful components declare 'use client'", () => {
    for (const slug of STATEFUL) {
      expect(firstLine(slug)).toBe('"use client";');
    }
  });

  test("every component transpiles as TSX", () => {
    const transpiler = new Bun.Transpiler({ loader: "tsx" });
    for (const file of files) {
      const src = readFileSync(join(REGISTRY, file), "utf8");
      expect(() => transpiler.transformSync(src)).not.toThrow();
    }
  });

  test("no Tailwind v3-only classnames (renamed or removed in v4)", () => {
    // Utilities that v4 removed or renamed; using them warns or silently breaks.
    const banned = [
      /\boutline-none\b/, // → outline-hidden (v4's outline-none means something else)
      /\bbg-gradient-to-/, // → bg-linear-to-*
      /\bflex-shrink-/, // → shrink-*
      /\bflex-grow\b/, // → grow
      /\b(?:bg|text|border|ring|divide|placeholder)-opacity-\d/, // → color/NN syntax
      /\boverflow-ellipsis\b/, // → text-ellipsis
      /\bdecoration-(?:slice|clone)\b/, // → box-decoration-*
    ];
    for (const file of files) {
      const src = readFileSync(join(REGISTRY, file), "utf8");
      for (const re of banned) {
        expect({ file, matches: re.test(src) ? re.source : null }).toEqual({
          file,
          matches: null,
        });
      }
    }
  });

  test("every design has its class", () => {
    expect(DESIGNS.length).toBeGreaterThan(10);
    for (const design of DESIGNS) {
      const defined = design === "flat" || CSS.includes(`\n.design-${design} {`);
      expect({ design, defined }).toEqual({ design, defined: true });
    }
  });

  test("components only use roles the stylesheet knows", () => {
    const known = new Set(CSS.match(/\.ui-[a-z]+(?:-[a-z]+)*/g)?.map((role) => role.slice(1)));
    for (const file of files) {
      const src = readFileSync(join(REGISTRY, file), "utf8");
      for (const [role] of src.matchAll(/(?<=["' ])ui-[a-z]+(?:-[a-z]+)*(?=["' ])/g)) {
        expect({ file, role, known: known.has(role) }).toEqual({ file, role, known: true });
      }
    }
  });

  test("button exposes the full variant and size matrix", () => {
    const src = readFileSync(join(REGISTRY, "button.tsx"), "utf8");
    for (const v of ["default", "outline", "secondary", "ghost", "destructive", "link"]) {
      expect(src).toContain(`${v}:`);
    }
    for (const s of ["xs", "sm", "md", "lg", "icon", "icon-xs", "icon-sm", "icon-md", "icon-lg"]) {
      expect(src).toContain(`"${s}"`);
    }
  });
});
