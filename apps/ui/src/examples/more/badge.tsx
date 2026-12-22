import { Badge } from "@/components/ui/badge";

/** Sizes: Use `sm` in tables and lists, and `lg` beside a page title. */
export function Sizes() {
  return (
    <div className="flex items-center gap-2">
      <Badge size="sm">Small</Badge>
      <Badge>Default</Badge>
      <Badge size="lg">Large</Badge>
    </div>
  );
}

/** With a dot: A dot in the text's own colour marks a live state. The word beside it carries the meaning. */
export function WithDot() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="success" className="gap-1.5">
        <span className="size-1.5 rounded-full bg-current" /> Online
      </Badge>
      <Badge variant="destructive" className="gap-1.5">
        <span className="size-1.5 rounded-full bg-current" /> Offline
      </Badge>
    </div>
  );
}

/** A count: Say what is being counted for people who can't see where it sits. */
export function Count() {
  return (
    <p className="flex items-center gap-2 text-sm font-medium">
      Messages
      <Badge>
        12 <span className="sr-only">unread</span>
      </Badge>
    </p>
  );
}
