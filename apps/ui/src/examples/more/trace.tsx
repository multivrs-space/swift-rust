import { CodeBlock } from "@/components/ui/code-block";
import { Trace, TraceStep } from "@/components/ui/trace";

/** When a step fails: Open the failed step from the start, and show the reason inside it. */
export function Failed() {
  return (
    <Trace className="w-full max-w-md">
      <TraceStep title="Installed packages" meta="4.1 s" />
      <TraceStep title="Build" status="failed" meta="0.9 s" defaultOpen>
        Can't find <code>./price</code> in <code>app/page.tsx</code>.
      </TraceStep>
      <TraceStep title="Deploy" status="waiting" />
    </Trace>
  );
}

/** With code inside: A step can hold anything, such as the command that ran. */
export function WithCode() {
  return (
    <Trace className="w-full max-w-md">
      <TraceStep title="Ran the tests" meta="1.2 s" defaultOpen>
        <CodeBlock language="text" code="bun test" />
      </TraceStep>
      <TraceStep title="Everything passed" />
    </Trace>
  );
}
