import { afterAll, expect, test } from "bun:test";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";

const CLI = resolve(import.meta.dir, "../../packages/swift-rust/bin/swift-rust.js");
const tmps: string[] = [];
afterAll(() => {
  for (const dir of tmps) rmSync(dir, { recursive: true, force: true });
});

/** A project with stand-ins for npm and the UI package that write down how they were called. */
function project(
  manifest: object,
  manager: "npm" | "bun" = "npm",
): { dir: string; update: (...args: string[]) => string[] } {
  const dir = mkdtempSync(join(tmpdir(), "sr-update-"));
  tmps.push(dir);
  const log = join(dir, "log.txt");
  const ui = join(dir, "node_modules", "@swift-rust", "ui");
  mkdirSync(join(ui, "dist"), { recursive: true });
  mkdirSync(join(dir, "bin"));
  writeFileSync(log, "");
  writeFileSync(join(dir, "package.json"), JSON.stringify(manifest));
  writeFileSync(join(dir, manager === "bun" ? "bun.lock" : "package-lock.json"), "{}");
  writeFileSync(join(ui, "package.json"), '{"version":"0.33.0"}');
  writeFileSync(
    join(ui, "dist", "cli.js"),
    `require("node:fs").appendFileSync(${JSON.stringify(log)}, "ui " + process.argv.slice(2).join(" ") + "\\n");`,
  );
  const stand = join(dir, "bin", manager);
  writeFileSync(stand, `#!/bin/sh\necho "${manager} $*" >> '${log}'\n`);
  chmodSync(stand, 0o755);
  return {
    dir,
    update: (...args) => {
      const run = Bun.spawnSync([process.execPath, CLI, "update", ...args], {
        cwd: dir,
        env: { ...process.env, PATH: `${join(dir, "bin")}${delimiter}${process.env.PATH}` },
      });
      expect(run.exitCode).toBe(0);
      return readFileSync(log, "utf8").trim().split("\n");
    },
  };
}

const posix = test.skipIf(process.platform === "win32");

posix("update brings @swift-rust/ui and its components along", () => {
  const { update } = project({
    dependencies: { "swift-rust": "^1.0.0" },
    devDependencies: { "@swift-rust/ui": "latest" },
  });
  expect(update("--yes")).toEqual([
    "npm install swift-rust@latest @swift-rust/ui@latest",
    "ui update --skip-install --yes",
  ]);
});

posix("bun moves packages listed as latest past their locked versions", () => {
  const latest = { "swift-rust": "^1.0.0", "@swift-rust/ui": "latest" };
  expect(project({ dependencies: latest }, "bun").update()[0]).toBe(
    "bun update --latest swift-rust @swift-rust/ui",
  );
  const ranges = { "swift-rust": "^1.0.0", "@swift-rust/ui": "^0.30.0" };
  expect(project({ dependencies: ranges }, "bun").update()[0]).toBe(
    "bun add swift-rust@latest @swift-rust/ui@latest",
  );
});

posix("update leaves @swift-rust/ui out when the project doesn't list it", () => {
  const { update } = project({ dependencies: { "swift-rust": "^1.0.0" } });
  expect(update()).toEqual(["npm install swift-rust@latest"]);
});

posix("a chosen version is only for swift-rust", () => {
  const { update } = project({
    dependencies: { "swift-rust": "^1.0.0", "@swift-rust/ui": "^0.30.0" },
  });
  expect(update("1.6.0")).toEqual(["npm install swift-rust@1.6.0"]);
});
