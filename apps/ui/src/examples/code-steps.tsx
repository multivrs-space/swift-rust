import { CodeSteps } from "@/components/ui/code-steps";

const START = `export default function Menu() {
  return (
    <ul>
      <li>Rye</li>
      <li>Spelt</li>
    </ul>
  );
}`;

const LIST = `const loaves = ["Rye", "Spelt", "Sourdough"];

export default function Menu() {
  return (
    <ul>
      {loaves.map((loaf) => (
        <li key={loaf}>{loaf}</li>
      ))}
    </ul>
  );
}`;

const DATA = `import { getLoaves } from "@/lib/loaves";

export default async function Menu() {
  const loaves = await getLoaves();
  return (
    <ul>
      {loaves.map((loaf) => (
        <li key={loaf.id}>{loaf.name}</li>
      ))}
    </ul>
  );
}`;

export default function Example() {
  return (
    <CodeSteps
      filename="src/app/menu/page.tsx"
      className="max-w-2xl"
      steps={[
        {
          title: "Start with plain HTML",
          note: "Write the page the way you want it to look.",
          code: START,
        },
        {
          title: "Turn the items into a list",
          note: "One line draws every loaf, so a new one is a single word.",
          code: LIST,
        },
        {
          title: "Read them from your data",
          note: "The page runs on the server, so it can wait for the answer.",
          code: DATA,
        },
      ]}
    />
  );
}
