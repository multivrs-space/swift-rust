import { Image } from "swift-rust/image";
import { photos } from "@/lib/photos";

export const metadata = {
  title: "Gallery",
  description: "Responsive images that keep their place while they load.",
};

export default function GalleryPage() {
  return (
    <div className="page">
      <h1 className="text-4xl font-semibold tracking-tight">Gallery</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Reload with a slow connection to see each photo’s preview. The photos and their previews are
        listed in <code className="font-mono text-sm">src/lib/photos.ts</code>.
      </p>
      <div className="mt-10 columns-1 gap-4 sm:columns-2">
        {photos.map((photo, index) => (
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(max-width: 40rem) 100vw, 32rem"
            placeholder="blur"
            blurDataURL={photo.blur}
            priority={index === 0}
            className="mb-4 h-auto w-full rounded-lg"
          />
        ))}
      </div>
    </div>
  );
}
