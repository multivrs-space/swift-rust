import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

/** In a button: Remind people of the shortcut where they already press. It is extra, so hide it from the button's name. */
export function InButton() {
  return (
    <Button variant="outline">
      Save <Kbd aria-hidden>⌘S</Kbd>
    </Button>
  );
}

/** A table of shortcuts: One `Kbd` for each key, with a word between keys that are pressed one after another. */
export function List() {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-12 gap-y-3 text-sm">
      <dt>Search</dt>
      <dd>
        <Kbd>⌘</Kbd> <Kbd>K</Kbd>
      </dd>
      <dt>Go to orders</dt>
      <dd>
        <Kbd>G</Kbd> then <Kbd>O</Kbd>
      </dd>
    </dl>
  );
}

/** In a sentence: It is the height of the text around it, so lines keep their spacing. */
export function InText() {
  return (
    <p className="max-w-xs text-sm leading-relaxed">
      Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search, or <Kbd>Esc</Kbd> to close.
    </p>
  );
}
