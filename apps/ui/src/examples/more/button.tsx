import { ArrowDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** How strong it looks: Use one `default` button on a screen, for the main thing to do. The others step back so that it stands out. */
export function Variants() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Destructive</Button>
    </div>
  );
}

/** Sizes: `default` fits beside an input. Keep small ones for dense places such as tables. */
export function Sizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg">Large</Button>
    </div>
  );
}

/** With an icon: Put the icon first when it says what happens, and last when it says where you go. An icon with no words needs an `aria-label`. */
export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <Plus aria-hidden /> New project
      </Button>
      <Button variant="outline">
        Show more <ArrowDown aria-hidden />
      </Button>
      <Button variant="ghost" size="icon" aria-label="Delete">
        <Trash2 aria-hidden />
      </Button>
    </div>
  );
}

/** While it works: Turn it off so it can't be pressed twice, and say what is happening. Keep the words close to the same length, so the button doesn't jump. */
export function Loading() {
  return (
    <Button disabled>
      <Spinner size="sm" className="text-current" aria-hidden /> Sending
    </Button>
  );
}
