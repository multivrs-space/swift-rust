import { RecordFan } from "@/components/ui/record-fan";

const ALBUMS = [
  { title: "Game Night", artist: "Second Player", src: "/images/collage.jpg" },
  { title: "Round Towers", artist: "Harbour Morning", src: "/images/towers.jpg" },
  { title: "Deep Breath", artist: "Paper Boats", src: "/images/portrait.jpg" },
  { title: "Gray Sky", artist: "Night Bus", src: "/images/skyscrapers.jpg" },
  { title: "Soft Corners", artist: "The Cubes", src: "/images/cube.jpg" },
  { title: "Two Masts", artist: "Slow Tide", src: "/images/spire.jpg" },
  { title: "Third Floor", artist: "Roof Garden", src: "/images/balconies.jpg" },
  { title: "Hundred Windows", artist: "Corner Shop", src: "/images/round-tower.jpg" },
];

export default function Example() {
  return <RecordFan label="Albums" items={ALBUMS} />;
}
