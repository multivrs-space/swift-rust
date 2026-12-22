import { TapeShelf } from "@/components/ui/tape-shelf";

const TAPES = [
  { title: "Harbour Morning", by: "Plucked strings", src: "/sounds/harbour-morning.mp3" },
  { title: "Night Bus", by: "Keys and a slow beat", src: "/sounds/night-bus.mp3" },
  { title: "Paper Boats", by: "Small bells", src: "/sounds/paper-boats.mp3" },
  { title: "Corner Shop", by: "Something to hum along to", src: "/sounds/corner-shop.mp3" },
  { title: "Slow Tide", by: "For the end of the day", src: "/sounds/slow-tide.mp3" },
  { title: "Roof Garden", by: "Warm evening, light drums", src: "/sounds/roof-garden.mp3" },
];

export default function Example() {
  return <TapeShelf label="Tapes for the drive" tapes={TAPES} className="max-w-2xl" />;
}
