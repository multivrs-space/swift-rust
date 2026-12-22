"use client";

import { CodeBlock } from "@/components/ui/code-block";

export default function Example() {
  return (
    <CodeBlock
      className="w-full max-w-lg"
      filename="app/page.tsx"
      language="tsx"
      code={`export default function Page() {
  return <h1>Hello</h1>;
}`}
    />
  );
}
