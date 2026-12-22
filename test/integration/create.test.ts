import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const GEN_PKG = join(ROOT, "packages", "create-swift-rust");
const GEN = join(GEN_PKG, "dist", "index.js");
const FONT_GOOGLE = join(ROOT, "packages", "font", "dist", "google.js");

// Each scaffold asks the npm registry for the latest swift-rust (4s timeout).
setDefaultTimeout(30_000);

const tmps: string[] = [];
function scaffold(args: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), "sr-create-"));
  tmps.push(dir);
  const r = spawnSync("node", [GEN, "app", ...args, "--yes"], { cwd: dir, encoding: "utf8" });
  if (r.status !== 0)
    throw new Error(`scaffold failed (${args.join(" ")}):\n${r.stdout}\n${r.stderr}`);
  return join(dir, "app");
}

beforeAll(() => {
  // Ensure the generator + font dist are built (the test imports both).
  for (const pkg of [GEN_PKG, join(ROOT, "packages", "font")]) {
    const r = spawnSync("bun", ["run", "build"], { cwd: pkg, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`build ${pkg} failed:\n${r.stderr}`);
  }
}, 120_000);

afterAll(() => {
  for (const d of tmps) rmSync(d, { recursive: true, force: true });
});

describe("create-swift-rust: full demo", () => {
  const app = () => scaffold(["--full"]);
  test("scaffolds the demo routes + editor config", () => {
    const a = app();
    expect(existsSync(join(a, "src", "app", "blog"))).toBe(true);
    expect(existsSync(join(a, "src", "app", "dashboard"))).toBe(true);
    expect(existsSync(join(a, ".vscode", "settings.json"))).toBe(true);
    const pkg = JSON.parse(readFileSync(join(a, "package.json"), "utf8"));
    expect(pkg.dependencies?.["swift-rust"]).toBeDefined();
  });
});

describe("create-swift-rust: minimal (TS)", () => {
  test("clean app, no demo routes, no deprecated baseUrl", () => {
    const a = scaffold(["--minimal"]);
    expect(existsSync(join(a, "src", "app", "page.tsx"))).toBe(true);
    expect(existsSync(join(a, "src", "app", "blog"))).toBe(false);
    expect(existsSync(join(a, "biome.json"))).toBe(true);
    const tsconfig = readFileSync(join(a, "tsconfig.json"), "utf8");
    expect(tsconfig).not.toContain("baseUrl");
    expect(tsconfig).not.toContain("ignoreDeprecations");
  });
});

describe("create-swift-rust: minimal (JS + ESLint + no Tailwind + top-level app)", () => {
  test("honors every flag", () => {
    const a = scaffold(["--minimal", "--js", "--eslint", "--no-tailwind", "--no-src-dir"]);
    expect(existsSync(join(a, "jsconfig.json"))).toBe(true);
    expect(existsSync(join(a, "eslint.config.mjs"))).toBe(true);
    expect(existsSync(join(a, "app", "page.jsx"))).toBe(true);
    expect(existsSync(join(a, "src"))).toBe(false);
    expect(existsSync(join(a, "tailwind.config.ts"))).toBe(false);
  });
});

describe("create-swift-rust: UI kit selection", () => {
  test("swift-rust ui scaffolds the registry components + cn helper + professional home", () => {
    const a = scaffold(["--minimal", "--swift-rust-ui"]);
    const ui = join(a, "src", "components", "ui");
    for (const name of ["accordion", "alert", "avatar", "button", "card", "input", "label"]) {
      expect(existsSync(join(ui, `${name}.tsx`))).toBe(true);
    }
    // The styles come with the components, and the app loads them.
    expect(readFileSync(join(ui, "design.ts"), "utf8")).toContain('"glass"');
    expect(existsSync(join(ui, "designs.css"))).toBe(true);
    expect(readFileSync(join(a, "src", "app", "globals.css"), "utf8")).toContain(
      '@import "../components/ui/designs.css";',
    );
    // cn helper lands at lib/utils.ts; the home page uses the scaffolded button.
    expect(existsSync(join(a, "src", "lib", "utils.ts"))).toBe(true);
    const page = readFileSync(join(a, "src", "app", "page.tsx"), "utf8");
    expect(page).toContain('from "@/components/ui/button"');
    // A UI kit implies Tailwind even though --tailwind wasn't passed.
    expect(existsSync(join(a, "src", "app", "globals.css"))).toBe(true);
    // swift-rust ui doesn't need class-variance-authority.
    const pkg = JSON.parse(readFileSync(join(a, "package.json"), "utf8"));
    expect(pkg.dependencies?.clsx).toBeDefined();
    expect(pkg.dependencies?.["class-variance-authority"]).toBeUndefined();
    expect(pkg.devDependencies?.shadcn).toBeUndefined();
  });

  test("swift-rust ui JavaScript scaffold contains valid JS/JSX", () => {
    const a = scaffold(["--minimal", "--js", "--swift-rust-ui"]);
    const files: string[] = [];
    const collect = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, entry.name);
        if (entry.isDirectory()) collect(p);
        else if (/\.(jsx?|mjs)$/.test(entry.name)) files.push(p);
      }
    };
    collect(join(a, "src"));
    for (const file of files) {
      const loader = file.endsWith(".jsx") ? "jsx" : "js";
      expect(() =>
        new Bun.Transpiler({ loader }).transformSync(readFileSync(file, "utf8")),
      ).not.toThrow();
    }
  });

  test("shadcn scaffolds components.json + the shadcn devDep", () => {
    const a = scaffold(["--minimal", "--shadcn"]);
    expect(existsSync(join(a, "components.json"))).toBe(true);
    expect(existsSync(join(a, "src", "components", "ui", "button.tsx"))).toBe(true);
    const pkg = JSON.parse(readFileSync(join(a, "package.json"), "utf8"));
    expect(pkg.dependencies?.["class-variance-authority"]).toBeDefined();
    expect(pkg.devDependencies?.shadcn).toBeDefined();
  });

  test("--no-ui leaves the project without a components/ui dir", () => {
    const a = scaffold(["--minimal", "--no-ui", "--tailwind"]);
    expect(existsSync(join(a, "src", "components", "ui"))).toBe(false);
    expect(existsSync(join(a, "components.json"))).toBe(false);
  });
});

describe("create-swift-rust: generated code is clean", () => {
  const variants = [
    ["--minimal", "--no-tailwind", "--no-ui"],
    ["--minimal", "--tailwind", "--no-ui"],
    ["--minimal", "--swift-rust-ui"],
    ["--minimal", "--shadcn"],
    ["--minimal", "--js", "--no-tailwind", "--no-src-dir"],
    ["--full"],
  ];
  const biome = join(ROOT, "node_modules", ".bin", "biome");

  for (const args of variants) {
    test(`${args.join(" ")} passes its own lint`, () => {
      const a = scaffold(args);
      const r = spawnSync(biome, ["check", ".", "--vcs-enabled=false"], {
        cwd: a,
        encoding: "utf8",
      });
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    });
  }

  test("styles use only defined tokens and the fonts the layout loads", () => {
    for (const args of variants) {
      const a = scaffold(args);
      const app = existsSync(join(a, "src")) ? join(a, "src", "app") : join(a, "app");
      const css = readFileSync(join(app, "globals.css"), "utf8");
      const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
      const used = [...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
      const fromLayout = ["--font-geist", "--font-geist-mono"];
      expect(used.filter((name) => !defined.has(name) && !fromLayout.includes(name ?? ""))).toEqual(
        [],
      );
      expect(css).not.toMatch(/(--[\w-]+):\s*var\(\1[,)]/);
      expect(
        readFileSync(join(app, `layout.${args.includes("--js") ? "jsx" : "tsx"}`), "utf8"),
      ).not.toContain("googleapis");
    }
  });

  test("links point at the live documentation", () => {
    const a = scaffold(["--minimal", "--swift-rust-ui"]);
    for (const file of ["README.md", "src/app/page.tsx"]) {
      expect(readFileSync(join(a, file), "utf8")).not.toContain("vercel.app");
    }
  });
});

describe("generated layout font imports are real exports", () => {
  // This is the regression guard for the `Geist_Mono` bug: every name the
  // scaffolded layout imports from swift-rust/font/google must actually exist.
  test("every swift-rust/font/google import resolves", async () => {
    const a = scaffold(["--minimal"]);
    const layout = readFileSync(join(a, "src", "app", "layout.tsx"), "utf8");
    const match = layout.match(/import\s*\{([^}]+)\}\s*from\s*["']swift-rust\/font\/google["']/);
    expect(match).not.toBeNull();
    const names = (match?.[1] ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    expect(names.length).toBeGreaterThan(0);
    const mod = (await import(FONT_GOOGLE)) as Record<string, unknown>;
    for (const name of names) {
      expect(typeof mod[name]).toBe("function");
    }
  });
});
