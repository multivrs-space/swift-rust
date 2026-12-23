import { TitleArc } from "@/components/ui/title-arc";

const PLACES = [
  {
    title: "Round Towers",
    note: "Copenhagen",
    src: "/images/towers.jpg",
    alt: "Two round towers with curved balconies, seen from below",
  },
  {
    title: "Gray Sky",
    note: "Chicago",
    src: "/images/skyscrapers.jpg",
    alt: "Brick and glass skyscrapers under a gray sky",
  },
  {
    title: "Two Masts",
    note: "Berlin",
    src: "/images/spire.jpg",
    alt: "The top of a tower with two masts",
  },
  {
    title: "Deep Breath",
    note: "The studio",
    src: "/images/portrait.jpg",
    alt: "A person with round glasses, eyes closed, smiling",
  },
  {
    title: "Hundred Windows",
    note: "Rotterdam",
    src: "/images/round-tower.jpg",
    alt: "A round tower with many windows",
  },
  {
    title: "Game Night",
    note: "The arcade",
    src: "/images/collage.jpg",
    alt: "A person in a headset floating between glowing cubes",
  },
];

export default function Example() {
  return <TitleArc label="Photo projects" items={PLACES} className="max-w-3xl" />;
}
