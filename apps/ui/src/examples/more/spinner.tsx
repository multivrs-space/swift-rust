import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** Sizes: Small fits beside text. Large can stand alone in an empty panel. */
export function Sizes() {
  return (
    <div className="flex items-center gap-6">
      <Spinner size="sm" aria-label="Loading" />
      <Spinner aria-label="Loading" />
      <Spinner size="lg" aria-label="Loading" />
    </div>
  );
}

/** With words: Say what you are waiting for if it takes more than a second or two. The words are enough for a screen reader, so hide the spinner. */
export function WithWords() {
  return (
    <p role="status" className="flex items-center gap-3 text-sm">
      <Spinner size="sm" aria-hidden /> Looking for rooms in Lisbon
    </p>
  );
}

/** In a button: Keep the button's words, so people know what they are waiting for, and turn it off. */
export function InButton() {
  return (
    <Button disabled>
      <Spinner size="sm" aria-hidden /> Saving
    </Button>
  );
}
