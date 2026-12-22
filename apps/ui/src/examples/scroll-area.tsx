import { ScrollArea } from "@/components/ui/scroll-area";

export default function Example() {
  return (
    <ScrollArea
      tabIndex={0}
      role="region"
      aria-label="Versions"
      className="h-40 w-56 rounded-xl border border-border p-3 text-sm"
    >
      {Array.from({ length: 20 }, (_, index) => `1.${20 - index}.0`).map((version) => (
        <p key={version} className="py-1">
          {version}
        </p>
      ))}
    </ScrollArea>
  );
}
