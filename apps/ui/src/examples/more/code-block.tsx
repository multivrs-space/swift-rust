"use client";

import { useState } from "react";
import { CodeBlock } from "@/components/ui/code-block";

const FILES = {
  "page.tsx": `import { Counter } from "./counter";

export default function Page() {
  return <Counter start={1} />;
}`,
  "counter.tsx": `"use client";

import { useState } from "react";

export function Counter({ start }: { start: number }) {
  const [count, setCount] = useState(start);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}`,
};

/** Point at a line: Pass the line numbers to `highlight`. It is the quickest way to show what changed. */
export function Highlighted() {
  return (
    <CodeBlock
      className="w-full max-w-lg"
      filename="swift-rust.config.json"
      highlight={[3]}
      code={`{
  "target": "multivrs",
  "autoApplyGuard": true
}`}
    />
  );
}

/** Line numbers: Turn them on when your text mentions a line, or when the code is long. */
export function Numbered() {
  return (
    <CodeBlock
      className="w-full max-w-lg"
      showLineNumbers
      code={`const total = items
  .filter((item) => item.inBasket)
  .reduce((sum, item) => sum + item.price, 0);

if (total > 50) applyFreeDelivery();`}
    />
  );
}

/** Several files: Anything can go in `header`. Here it holds a button for each file. */
export function Tabbed() {
  const [open, setOpen] = useState<keyof typeof FILES>("page.tsx");
  return (
    <CodeBlock
      className="w-full max-w-lg"
      code={FILES[open]}
      header={(Object.keys(FILES) as (keyof typeof FILES)[]).map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={open === name}
          onClick={() => setOpen(name)}
          className="mr-4 aria-pressed:text-foreground"
        >
          {name}
        </button>
      ))}
    />
  );
}

/** Commands: Use `language="text"` for anything that isn't code, so that ordinary words aren't coloured. */
export function Plain() {
  return <CodeBlock className="w-full max-w-lg" language="text" code="bun create swift-rust" />;
}
