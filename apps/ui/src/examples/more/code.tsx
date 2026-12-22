import { Code, Pre } from "@/components/ui/code";

/** In a sentence: Use `Code` for names people have to type exactly, such as files, commands and settings. */
export function Inline() {
  return (
    <p className="max-w-md text-sm leading-relaxed">
      Copy <Code>.env.example</Code> to <Code>.env.local</Code>, then run <Code>bun run dev</Code>.
    </p>
  );
}

/** Output from a terminal: `Pre` keeps every space and line. For code with colours and a copy button, use a Code Block. */
export function Output() {
  return (
    <Pre className="w-full max-w-md">{`✓ 24 passed
✗ 1 failed
  prices.test.ts:18  expected 850, got 851`}</Pre>
  );
}
