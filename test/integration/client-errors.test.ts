import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  diagnoseClientError,
  projectStack,
  readHydrationDiff,
} from "../../packages/swift-rust/bin/client-errors.mjs";

const SOURCE = `"use client";
import { useEffect } from "react";

export function Clock() {
  useEffect(() => {
    document.title = String(Date.now());
  }, []);
  return (
    <p>
      <time>{Date.now()}</time>
    </p>
  );
}

export function Badge({ user }) {
  return (
    <span className="badge">
      <b className="name strong">{user.name}</b>
    </span>
  );
}
`;

const mismatch = (component: string, rows: string) =>
  `Hydration failed because the server rendered text didn't match the client. This can happen if a SSR-ed Client Component used:

- Variable input such as \`Date.now()\` or \`Math.random()\` which changes each time it's called.

https://react.dev/link/hydration-mismatch

  <main>
    <SrIsland user={{...}}>
      <Suspense fallback={null}>
        <${component}>
${rows}
`;

let cwd = "";
let file = "";
let map: { mappings: string; sources: string[] };
let code = "";

beforeAll(async () => {
  cwd = realpathSync(mkdtempSync(join(tmpdir(), "sr-client-")));
  file = join(cwd, "clock.tsx");
  writeFileSync(file, SOURCE);
  const built = await Bun.build({
    entrypoints: [file],
    external: ["react", "react/*"],
    sourcemap: "external",
  });
  code = await (built.outputs[0] as Blob).text();
  map = await (built.outputs.find((output) => output.kind === "sourcemap") as Blob).json();
});
afterAll(() => rmSync(cwd, { recursive: true, force: true }));

const url = "http://localhost:3210/_swift-rust/client/dev-1/clock-abc.js";
const explain = (report: object) =>
  diagnoseClientError(report, {
    cwd,
    files: [file] as never[],
    mapFor: (address: string) => (address === url ? map : null),
  }) as any;

function at(text: string) {
  const lines = code.split("\n");
  const line = lines.findIndex((row) => row.includes(text));
  return { line: line + 1, column: (lines[line] ?? "").indexOf(text) + 1 };
}

describe("errors from the browser", () => {
  test("a bundled stack leads to the project file, in every browser's format", () => {
    const { line, column } = at("user.name");
    for (const row of [
      `TypeError: x\n    at Badge (${url}:${line}:${column})`,
      `Badge@${url}:${line}:${column}`,
    ]) {
      expect(projectStack(row, { cwd, mapFor: () => map })).toContain(`at Badge (${file}:18:`);
      const found = explain({
        kind: "error",
        name: "TypeError",
        message: "boom",
        stack: row,
        page: "/team",
      });
      expect(found.location).toMatchObject({ file: "clock.tsx", line: 18 });
      expect(found.context).toBe("in the browser, on /team");
    }
  });

  test("a mismatch points at the cause, not at an effect", () => {
    const found = explain({
      kind: "error",
      message: mismatch(
        "Clock2",
        "          <p>\n            <time>\n+             200\n-             100",
      ),
    });
    expect(found.code).toBe("SR0133");
    expect(found.title).toContain("`Clock`");
    expect(found.location).toMatchObject({ file: "clock.tsx", line: 10 });
    expect(found.notes.join("\n")).toContain("the server sent: `100`");
    expect(found.notes.join("\n")).toContain("the browser drew: `200`");
  });

  test("without a visible cause, it points at the element", () => {
    const message = mismatch(
      "Badge",
      '          <span className="badge">\n            <b\n+             className="name strong"\n-             className="name"\n            >',
    );
    expect(explain({ kind: "error", message }).location).toMatchObject({ line: 18 });
  });

  test("ids from useId are named as the cause", () => {
    const message = mismatch(
      "Badge",
      '          <span\n+           id="_R_u55j_trigger"\n-           id="_R_9sabae_trigger"\n          >',
    );
    const found = explain({ kind: "error", message });
    expect(found.title).toContain("an id in `Badge`");
    expect(found.notes.join(" ")).toContain("not in your component");
    const other = message.replace("_R_u55j_trigger", "_R_u55j_panel");
    expect(explain({ kind: "error", message: other }).title).not.toContain("an id in");
  });

  test("a browser extension isn't blamed on the app", () => {
    const message = mismatch(
      "Badge",
      '          <span\n-           data-gramm="false"\n          >',
    );
    const found = explain({ kind: "error", message });
    expect(found.severity).toBe("warning");
    expect(found.title).toContain("extension");
  });

  test("React's warnings are explained", () => {
    const { line, column } = at("user.name");
    const owner = `    at Badge (${url}:${line}:${column})`;
    const cases: [string, string][] = [
      [
        'Each child in a list should have a unique "key" prop.\n\nCheck the render method of `Badge`.',
        "needs a `key`, in `Badge`",
      ],
      [
        "In HTML, <div> cannot be a descendant of <p>.\nThis will cause a hydration error.",
        "`<div>` can't go inside `<p>`",
      ],
      ["In HTML, <a> cannot contain a nested <a>.", "`<a>` can't go inside `<a>`"],
      [
        "Cannot update a component (`App`) while rendering a different component (`Badge`).",
        "`Badge` changes the state of `App`",
      ],
      ["React does not recognize the `isNew` prop on a DOM element.", "no `isNew` attribute"],
      ["Invalid DOM property `tabindex`. Did you mean `tabIndex`?", "`tabindex` as `tabIndex`"],
    ];
    for (const [message, title] of cases) {
      const found = explain({ kind: "console", message, owner });
      expect(found.title).toContain(title);
      expect(found.location.file).toBe("clock.tsx");
      expect(found.helps.length).toBeGreaterThan(0);
    }
  });

  test("the app's own console.error isn't an issue", () => {
    expect(explain({ kind: "console", message: "could not save the draft" })).toBeNull();
  });

  test("odd input is fine", () => {
    expect(readHydrationDiff("no diff here")).toBeNull();
    for (const report of [
      {},
      { message: null },
      { message: "hydration", stack: 5 },
      { kind: "error", stack: "@:" },
    ]) {
      expect(() => explain(report)).not.toThrow();
    }
  });
});
