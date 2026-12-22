import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { COMPONENT_DOCS } from "./component-docs";
import PROPS from "./component-props.json";
import { COMPONENT_USAGE, usageCode } from "./component-usage";
import { COMPONENTS } from "./components";

const SRC = join(import.meta.dir, "..");
const REGISTRY = join(SRC, "../../../packages/ui/registry/components");
const installable = COMPONENTS.filter((entry) => entry.status !== "soon").map((c) => c.slug);

describe("component docs", () => {
  test("every catalog component has a description", () => {
    for (const component of COMPONENTS) {
      expect(COMPONENT_DOCS[component.slug]?.description).toBeTruthy();
    }
  });

  test("every installable component has an example, props and accessibility notes", () => {
    for (const slug of installable) {
      expect({ slug, example: existsSync(join(SRC, "examples", `${slug}.tsx`)) }).toEqual({
        slug,
        example: true,
      });
      expect(Object.keys(PROPS)).toContain(slug);
      expect(COMPONENT_DOCS[slug]?.accessibility?.length ?? 0).toBeGreaterThan(0);
    }
  });

  test("every installable component says when to use it, with code that names only its own parts", () => {
    for (const slug of installable) {
      expect({ slug, when: (COMPONENT_USAGE[slug]?.when.length ?? 0) > 40 }).toEqual({
        slug,
        when: true,
      });
      const code = usageCode(slug);
      expect(code).toContain(`from "@/components/ui/${slug}"`);
      const known = new Set(Object.values(PROPS).flatMap((parts) => parts.map((p) => p.name)));
      for (const [, tag] of (COMPONENT_USAGE[slug]?.code ?? "").matchAll(/<([A-Z]\w+)/g)) {
        expect(
          known.has(tag as string) || tag === "Toaster" || code.includes(`function ${tag}`),
        ).toBe(true);
      }
    }
  });

  test("the site uses the same files the registry installs", () => {
    for (const file of readdirSync(REGISTRY)) {
      const copy = join(SRC, "components/ui", file);
      expect({ file, same: readFileSync(copy, "utf8") }).toEqual({
        file,
        same: readFileSync(join(REGISTRY, file), "utf8"),
      });
    }
  });

  test("every registry component is in the catalog", () => {
    expect(Object.keys(PROPS).filter((slug) => !installable.includes(slug))).toEqual([]);
  });
});
