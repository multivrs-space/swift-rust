import { Code, Pre } from "@/components/ui/code";

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 text-sm">
      <p>
        Set <Code>PORT</Code> to choose the port.
      </p>
      <Pre>PORT=8080 bun server.mjs</Pre>
    </div>
  );
}
