import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { COMPONENTS } from "./components";
import { DESIGN_LIST } from "./designs";
import { splitExamples } from "./split-examples";
import { withDesign } from "./with-design";

const DIR = join(import.meta.dir, "../examples");
const FILES = readdirSync(join(DIR, "more")).filter((file) => file.endsWith(".tsx"));
const read = (path: string) => readFileSync(join(DIR, path), "utf8");
const parser = new Bun.Transpiler({ loader: "tsx" });

describe("examples", () => {
  test("every installable component has more than one", () => {
    const missing = COMPONENTS.filter(
      (entry) => entry.status !== "soon" && !FILES.includes(`${entry.slug}.tsx`),
    );
    expect(missing).toEqual([]);
  });

  test("each has a title, an explanation and an address of its own", () => {
    for (const file of FILES) {
      const examples = splitExamples(read(`more/${file}`));
      expect(examples.length).toBeGreaterThan(0);
      expect(new Set(examples.map((example) => example.id)).size).toBe(examples.length);
      for (const example of examples) {
        expect({ file, name: example.name, title: !!example.title }).toEqual({
          file,
          name: example.name,
          title: true,
        });
        expect(example.description.length).toBeGreaterThan(20);
      }
    }
  });

  test("the code still parses in every design, and says which one", () => {
    const codes = FILES.flatMap((file) => [
      read(file),
      ...splitExamples(read(`more/${file}`)).map((example) => example.code),
    ]);
    for (const code of codes) {
      for (const { id } of DESIGN_LIST) {
        const { code: designed, lines } = withDesign(code, id);
        expect(() => parser.transformSync(designed)).not.toThrow();
        if (id === "flat") expect(designed).toBe(code);
        else {
          expect(designed).toContain(id);
          expect(designed.split("\n")[(lines[0] ?? 0) - 1]).toContain(id);
        }
      }
    }
  }, 30_000);

  test("a snippet keeps only the imports and helpers it uses", () => {
    const [first, second] = splitExamples(`"use client";

import { useState } from "react";
import { A, type B } from "@/a";
import { C } from "@/c";

const LIST: B[] = [];

/** One: Uses the list. */
export function One() {
  return <A items={LIST} />;
}

/** Two words: Uses \`C\`. */
export function Two() {
  return <C />;
}
`);
    expect(first?.code).toBe(`"use client";

import { A, type B } from "@/a";

const LIST: B[] = [];

export function One() {
  return <A items={LIST} />;
}
`);
    expect(second).toMatchObject({ id: "two-words", title: "Two words", description: "Uses `C`." });
    expect(second?.code).not.toContain("@/a");
  });
});
