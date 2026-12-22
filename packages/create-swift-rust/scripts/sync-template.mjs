#!/usr/bin/env node
// Builds packages/create-swift-rust/templates/default from examples/full-demo.
// Run at build/prepack time so the published scaffold mirrors the live demo
// without committing a duplicate (which would drift). dotfiles are stored with
// a `_` prefix because npm rewrites/strips real dotfiles inside packages.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const repoRoot = resolve(pkgRoot, "..", "..");
const demo = join(repoRoot, "examples", "full-demo");
const out = join(pkgRoot, "templates", "default");
const uiRegistry = join(repoRoot, "packages", "ui", "registry");
const uiOut = join(pkgRoot, "templates", "ui");

const PLACEHOLDER = "__PROJECT_NAME__";

// The default swift-rust ui component set the scaffolder ships (keep in sync
// with SWIFT_RUST_UI_DEFAULTS in src/index.ts).
const UI_COMPONENTS = ["accordion", "alert", "avatar", "avatar-image", "button", "card", "input", "label"];

// Flatten the @swift-rust/ui registry into templates/ui so the published
// scaffolder can copy the canonical components without a workspace dependency.
async function syncUi() {
  await rm(uiOut, { recursive: true, force: true });
  await mkdir(uiOut, { recursive: true });
  for (const name of UI_COMPONENTS) {
    await cp(join(uiRegistry, "components", `${name}.tsx`), join(uiOut, `${name}.tsx`));
  }
  for (const file of ["design.ts", "designs.css"]) {
    await cp(join(uiRegistry, "components", file), join(uiOut, file));
  }
  await cp(join(uiRegistry, "lib", "utils.ts"), join(uiOut, "utils.ts"));
  console.log(`✓ synced ${UI_COMPONENTS.length} swift-rust ui components → ${uiOut}`);
}

async function main() {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await syncUi();

  // 1. Source tree + public assets (about 1.5 MB of photos).
  await cp(join(demo, "src"), join(out, "src"), { recursive: true });
  await cp(join(demo, "public"), join(out, "public"), { recursive: true });

  // 2. Verbatim config files.
  for (const f of ["swift-rust.config.json", "globals.d.ts", "postcss.config.mjs"]) {
    await cp(join(demo, f), join(out, f));
  }

  // The demo's own biome.json extends the monorepo config, so write the starter's.
  const { biomeConfig, formatJson } = await import("../dist/templates.js");
  await writeFile(join(out, "biome.json"), formatJson(biomeConfig()));
  const vercel = JSON.parse(await readFile(join(demo, "vercel.json"), "utf8"));
  await writeFile(join(out, "vercel.json"), formatJson(vercel));

  // 3. Standalone package.json (no workspace deps / turbo prebuild).
  const demoPkg = JSON.parse(await readFile(join(demo, "package.json"), "utf8"));
  // Newer Biome releases can format differently, so the starter pins the one it was formatted with.
  const repoPkg = JSON.parse(await readFile(join(repoRoot, "package.json"), "utf8"));
  const pkg = {
    name: PLACEHOLDER,
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: {
      dev: "swift-rust dev",
      build: "swift-rust build",
      start: "swift-rust start",
      lint: "biome check .",
      format: "biome format --write .",
      typecheck: "tsc --noEmit",
      test: "bun test",
    },
    dependencies: { ...demoPkg.dependencies },
    devDependencies: { ...demoPkg.devDependencies, "@biomejs/biome": repoPkg.devDependencies["@biomejs/biome"] },
    engines: {
      bun: ">=1.3.0",
    },
  };
  await writeFile(join(out, "package.json"), formatJson(pkg));

  // 4. tsconfig that resolves the published base config.
  const tsconfig = {
    extends: "swift-rust/tsconfig.base.json",
    compilerOptions: {
      lib: ["ESNext", "DOM", "DOM.Iterable"],
      jsx: "preserve",
      types: ["bun", "node"],
      paths: { "@/*": ["./src/*"] },
    },
    include: ["src/**/*", "globals.d.ts", ".swift-rust/types/**/*"],
    exclude: ["node_modules", "dist", ".swift-rust", ".turbo"],
  };
  await writeFile(join(out, "tsconfig.json"), formatJson(tsconfig));

  // 5. dotfiles (underscore-prefixed; scaffolder restores the dot).
  const gitignore = [
    "node_modules/",
    ".swift-rust/",
    ".vercel/",
    "dist/",
    ".turbo/",
    "target/",
    "*.log",
    ".DS_Store",
    "tsconfig.tsbuildinfo",
    "",
    "# env files — ignore everything except the example",
    ".env",
    ".env.*",
    "!.env.example",
    "",
  ].join("\n");
  await writeFile(join(out, "_gitignore"), gitignore);

  const envExample = await readFile(join(demo, ".env.example"), "utf8").catch(
    () => "# Copy the values you need into .env.local, which git ignores.\n",
  );
  await writeFile(join(out, "_env.example"), envExample);
  await writeFile(join(out, "_env.local"), envExample);

  const readme = `# ${PLACEHOLDER}

A [swift-rust](https://github.com/multivrs-space/swift-rust) app with a blog, a dashboard and an API.

## Develop

\`\`\`bash
bun install
bun run dev
\`\`\`

Open [http://localhost:3210](http://localhost:3210).

## Where things are

- \`src/app/blog\`: posts with dynamic routes, and a filter that runs in the browser
- \`src/app/gallery\`: images with previews
- \`src/app/dashboard\`: a nested layout, and a form handled by \`action.ts\`
- \`src/app/api\`: JSON routes
- \`src/lib/posts.ts\`: the data. It lives in memory, so new posts are gone after a restart
- \`src/lib/site.ts\`: the name and description of the site

## Check

\`\`\`bash
bun run lint
bun run typecheck
bun test
\`\`\`

## Deploy

\`bun run build\` writes \`dist/\`, ready for Multivrs. To run that build on your machine:

\`\`\`bash
cd dist && PORT=8080 bun server.mjs
\`\`\`

The [deploy guide](https://docs.multivrs.space/docs/getting-started/deploying) covers Multivrs and other hosts.
`;
  await writeFile(join(out, "README.md"), readme);

  console.log(`✓ synced template → ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
