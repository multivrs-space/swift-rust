import { AspectRatio } from "@/components/ui/aspect-ratio";

/** A square: The shape is width divided by height, so a square is `1`. The photo is cropped to fit, not squashed, because of `object-cover`. */
export function Square() {
  return (
    <div className="w-48">
      <AspectRatio ratio={1}>
        <img
          src="/images/portrait.jpg"
          alt="A person looking to the side"
          className="size-full rounded-xl object-cover"
        />
      </AspectRatio>
    </div>
  );
}

/** A row that lines up: Photos come in every shape. Giving them all the same one keeps a grid tidy. */
export function Grid() {
  const photos = [
    { src: "/images/towers.jpg", alt: "Glass towers" },
    { src: "/images/collage.jpg", alt: "A paper collage" },
    { src: "/images/skyscrapers.jpg", alt: "Skyscrapers from below" },
  ];
  return (
    <div className="grid w-full max-w-lg grid-cols-3 gap-3">
      {photos.map((photo) => (
        <AspectRatio key={photo.src} ratio={3 / 4}>
          <img src={photo.src} alt={photo.alt} className="size-full rounded-lg object-cover" />
        </AspectRatio>
      ))}
    </div>
  );
}
