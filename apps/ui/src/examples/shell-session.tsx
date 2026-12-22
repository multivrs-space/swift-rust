import { ShellSession } from "@/components/ui/shell-session";

export default function Example() {
  return (
    <ShellSession
      title="A new app"
      className="max-w-xl"
      steps={[
        {
          command: "bunx create-swift-rust bakery",
          runs: 1400,
          output: [{ text: "Created bakery", tone: "success" }],
        },
        { command: "cd bakery" },
        {
          command: "bunx @swift-rust/ui add button card",
          runs: 600,
          output: ["components/ui/button.tsx", "components/ui/card.tsx"],
        },
        {
          command: "bun run dev",
          runs: 300,
          output: [{ text: "Ready on http://localhost:3210", tone: "success" }],
        },
      ]}
    />
  );
}
