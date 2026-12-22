import { SlideWheel } from "@/components/ui/slide-wheel";

const SLIDES = [
  {
    title: "Round towers",
    note: "Copenhagen, May",
    src: "/images/towers.jpg",
    alt: "Two round towers with curved balconies, seen from below",
  },
  {
    title: "Head in the clouds",
    note: "Chicago, March",
    src: "/images/skyscrapers.jpg",
    alt: "Brick and glass skyscrapers under a gray sky",
  },
  {
    title: "Deep breath",
    note: "The studio, June",
    src: "/images/portrait.jpg",
    alt: "A person with round glasses, eyes closed, smiling",
  },
  {
    title: "Neon dream",
    note: "The arcade, October",
    src: "/images/collage.jpg",
    alt: "A person in a headset floating between glowing cubes",
  },
];

export default function Example() {
  return <SlideWheel label="Pictures from this year" slides={SLIDES} />;
}
