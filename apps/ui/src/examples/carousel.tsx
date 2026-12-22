"use client";

import { Carousel, CarouselItem } from "@/components/ui/carousel";

const photos = [
  { src: "/images/towers.jpg", alt: "Two glass office towers" },
  { src: "/images/skyscrapers.jpg", alt: "Skyscrapers from below" },
  { src: "/images/collage.jpg", alt: "Paper collage" },
  { src: "/images/portrait.jpg", alt: "Portrait" },
];

export default function Example() {
  return (
    <div className="w-full max-w-lg px-6">
      <Carousel aria-label="Photos">
        {photos.map((photo) => (
          <CarouselItem key={photo.src}>
            <img src={photo.src} alt={photo.alt} className="h-40 w-full rounded-lg object-cover" />
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  );
}
