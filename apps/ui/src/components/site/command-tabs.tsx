"use client";
import * as React from "react";
import { CodeBlock } from "@/components/ui/code-block";

const RUNNERS = { bun: "bunx", npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx" };
type Manager = keyof typeof RUNNERS;
const MANAGERS = Object.keys(RUNNERS) as Manager[];

/** A command to run, for each package manager. */
export function CommandTabs({ command }: { command: string }) {
  const [manager, setManager] = React.useState<Manager>("bun");
  return (
    <CodeBlock
      language="text"
      code={`${RUNNERS[manager]} ${command}`}
      header={
        <fieldset className="-ml-1 flex gap-4" aria-label="Package manager">
          {MANAGERS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={manager === name}
              onClick={() => setManager(name)}
              className="rounded px-1 transition-colors hover:text-foreground aria-pressed:font-medium aria-pressed:text-foreground"
            >
              {name}
            </button>
          ))}
        </fieldset>
      }
    />
  );
}
