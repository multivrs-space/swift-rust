import { Separator } from "@/components/ui/separator";

/** With a word in the middle: Two lines and a word. The lines are only decoration here, so hide them from screen readers. */
export function WithWord() {
  return (
    <div className="flex w-full max-w-xs items-center gap-3 text-sm text-muted-foreground">
      <Separator aria-hidden className="flex-1" />
      or
      <Separator aria-hidden className="flex-1" />
    </div>
  );
}

/** Between words in a row: Use `vertical`, and give the row a height so the line has something to fill. */
export function Vertical() {
  return (
    <div className="flex h-5 items-center gap-4 text-sm">
      <span>3 rooms</span>
      <Separator orientation="vertical" />
      <span>2 baths</span>
      <Separator orientation="vertical" />
      <span>Garden</span>
    </div>
  );
}
