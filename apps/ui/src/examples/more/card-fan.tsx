import { CardFan, FanCard } from "@/components/ui/card-fan";

const PHOTOS = [
  { src: "/images/towers.jpg", alt: "Two round towers with curved balconies" },
  { src: "/images/collage.jpg", alt: "Someone in a headset playing among glowing cubes" },
  { src: "/images/skyscrapers.jpg", alt: "Brick and glass skyscrapers from below" },
];

/** Always open: `alwaysOpen` keeps the cards spread out. They still lift when someone points at one. */
export function AlwaysOpen() {
  return (
    <CardFan label="Photos" alwaysOpen cardWidth={210}>
      {PHOTOS.map(({ src, alt }) => (
        <FanCard key={src} className="p-0">
          <img src={src} alt={alt} draggable={false} className="size-full object-cover" />
        </FanCard>
      ))}
    </CardFan>
  );
}
