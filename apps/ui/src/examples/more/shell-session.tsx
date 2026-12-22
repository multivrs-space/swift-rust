import { ShellSession } from "@/components/ui/shell-session";

/** Something goes wrong: Give a line a `tone` to show a warning or an error, then the command that puts it right. */
export function Tones() {
  return (
    <ShellSession
      title="Fixing a failed build"
      className="max-w-xl"
      steps={[
        {
          command: "bun run build",
          runs: 900,
          output: [
            { text: "src/app/menu/page.tsx:12", tone: "muted" },
            { text: "Price is missing on 1 loaf", tone: "error" },
          ],
        },
        {
          command: "bun run fix:prices",
          runs: 400,
          output: [{ text: "Used the default price for Rye", tone: "warning" }],
        },
        {
          command: "bun run build",
          runs: 900,
          output: [{ text: "18 pages built", tone: "success" }],
        },
      ]}
    />
  );
}

/** Wait for a press: With `autoPlay` off, the whole session is there to read, and people can play it. */
export function OnPress() {
  return (
    <ShellSession
      autoPlay={false}
      title="Back up the shop"
      className="max-w-xl"
      steps={[
        { command: "shop backup", runs: 1200, output: ["Saved 412 orders"] },
        { command: "shop backup --list", output: ["monday.zip", "tuesday.zip"] },
      ]}
    />
  );
}

/** Your own prompt: `prompt` can be any text. Raise `typingSpeed` when the commands are long. */
export function Prompt() {
  return (
    <ShellSession
      title="Database"
      prompt="shop=#"
      typingSpeed={60}
      className="max-w-xl"
      steps={[
        {
          command: "select name, price from loaves order by price desc limit 3;",
          output: ["Sourdough   6.50", "Rye         5.80", "Spelt       5.40"],
        },
        {
          command: "update loaves set price = 6 where name = 'Rye';",
          output: [{ text: "1 row changed", tone: "muted" }],
        },
      ]}
    />
  );
}
