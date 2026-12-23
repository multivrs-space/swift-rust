import { PhotoTunnel } from "@/components/ui/photo-tunnel";

const PHOTOS = [
  { title: "Looking up", src: "/images/skyscrapers.jpg", alt: "Skyscrapers under a gray sky" },
  { title: "The curve", src: "/images/towers.jpg", alt: "Round towers, seen from below" },
  { title: "Deep breath", src: "/images/portrait.jpg", alt: "A person smiling, eyes closed" },
  { title: "Game night", src: "/images/collage.jpg", alt: "A person among glowing cubes" },
  { title: "Tower two", src: "/images/round-tower.jpg", alt: "A round tower with many windows" },
  { title: "Balconies", src: "/images/balconies.jpg", alt: "Dark balconies, close up" },
  { title: "Cube", src: "/images/cube.jpg", alt: "A cube made of blue light" },
  { title: "Two masts", src: "/images/spire.jpg", alt: "The top of a tower with two masts" },
];

export default function Example() {
  return <PhotoTunnel label="City photos" photos={PHOTOS} className="h-96 sm:h-[32rem]" />;
}
