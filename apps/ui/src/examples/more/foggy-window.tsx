import { FoggyWindow } from "@/components/ui/foggy-window";

/** Your own view: `view` puts a photo behind the glass. `--fog` sets the color of the steam, and with `every={0}` the words only change when someone presses the glass. */
export function YourOwnView() {
  return (
    <FoggyWindow
      every={0}
      view="/images/skyscrapers.jpg"
      words={["Room 1204", "Best view in town"]}
      className="min-h-72 max-w-md [--fog:#e8d9c8]"
    />
  );
}
