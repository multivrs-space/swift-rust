import { FoggyWindow } from "@/components/ui/foggy-window";

export default function Example() {
  return (
    <FoggyWindow
      as="h3"
      words={["Stay in tonight", "Soup is on", "Call your sister"]}
      className="min-h-80 max-w-2xl sm:text-8xl"
    />
  );
}
