import { TapeShelf } from "@/components/ui/tape-shelf";

/** Your own colors: Give each tape a `color`. The titles sit on a paper label, so they stay readable on any of them. */
export function YourOwnColors() {
  return (
    <TapeShelf
      label="Demo tapes"
      className="max-w-2xl"
      tapes={[
        { title: "Take one", by: "March", src: "/sounds/roof-garden.mp3", color: "#26262b" },
        { title: "Take two", by: "April", src: "/sounds/corner-shop.mp3", color: "#8d8f98" },
        { title: "The good one", by: "May", src: "/sounds/night-bus.mp3", color: "#d7263d" },
      ]}
    />
  );
}
