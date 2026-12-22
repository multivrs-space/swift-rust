A plain `<img>` makes the page jump when it loads, and leaves a hole until then. `Image` reserves the space, shows a blurred preview, and waits to load photos that are further down.

## Show an image

Put the file in `public`, then describe it.

```tsx app/page.tsx
import { Image } from "swift-rust/image";

export default function HomePage() {
  return (
    <Image
      src="/photos/towers.jpg"
      alt="Two glass office towers seen from the street"
      width={1600}
      height={1220}
      placeholder="blur"
      blurDataURL="data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAABQAgCdASoQAAwAA4BaJYwCxC8AFk2j6ePBD0AA/vQ7j61CEB+jDPaHp/tPaY5zCmT95vYC5xWMvNXpobAWQoTiGQWwqX8uSFSIYlWrqVySjh7mybRkagE/vDwSyKfdtNrEAA=="
    />
  );
}
```

- `alt` says what the picture shows, for people who can't see it. Use `alt=""` if it is only decoration.
- `width` and `height` are the size of the file. To change how big it looks, use CSS.
- `blurDataURL` is a tiny copy of the photo, written as text. Every image needs one, and the next section makes them for you.

## Make the previews

This script goes through `public`, and writes down the size and preview of every image.

1. Install sharp, which reads images.

   ```bash
   bun add -d sharp
   ```

2. Save this as `scripts/blur.ts`.

   ```ts scripts/blur.ts
   import { Glob } from "bun";
   import sharp from "sharp";

   const images: Record<string, { width: number; height: number; blur: string }> = {};

   for await (const file of new Glob("**/*.{jpg,jpeg,png,webp,avif}").scan("public")) {
     const image = sharp(`public/${file}`).rotate();
     const { autoOrient } = await image.metadata();
     const small = await image.resize(16).webp({ quality: 40 }).toBuffer();
     images[`/${file}`] = {
       width: autoOrient.width,
       height: autoOrient.height,
       blur: `data:image/webp;base64,${small.toString("base64")}`,
     };
   }

   await Bun.write("src/lib/images.json", JSON.stringify(images, null, 2));
   ```

3. Run it. Run it again whenever you add or change an image.

   ```bash
   bun scripts/blur.ts
   ```

4. Write one small component that looks everything up, and use it everywhere.

   ```tsx components/photo.tsx
   import { Image } from "swift-rust/image";
   import images from "@/lib/images.json";

   export function Photo({ src, alt }: { src: keyof typeof images; alt: string }) {
     const { width, height, blur } = images[src];
     return (
       <Image
         src={src}
         alt={alt}
         width={width}
         height={height}
         placeholder="blur"
         blurDataURL={blur}
       />
     );
   }
   ```

Now a photo is one line, and a misspelled path is an error in your editor:

```tsx app/page.tsx
<Photo src="/photos/towers.jpg" alt="Two glass office towers seen from the street" />
```

## The first image on the page

Images wait until they are nearly on screen. The large one at the top shouldn't wait, so add `priority` to it. Leave it off all the others.

```tsx
<Image {...hero} priority />
```

## Fit the image to its place

Make it as wide as its container, and let the height follow:

```css app/globals.css
img {
  max-width: 100%;
  height: auto;
}
```

To fill a box of a fixed shape, and crop what doesn't fit:

```css app/globals.css
.cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
```

## Send smaller files to smaller screens

`sizes` tells the browser how wide the image will be, so that it can pick a suitable file.

```tsx
<Image {...photo} sizes="(max-width: 40rem) 100vw, 40rem" />
```

> [!NOTE]
> Whether smaller files exist depends on where your app runs. In development and on Multivrs, every size returns your original file. Save photos no wider than you need, usually 1600 to 2000 pixels.

## Images from another site

Give `Image` a `loader`. It returns the address to use. If the other site can resize images, put the width in it.

```tsx components/cover.tsx
import { Image } from "swift-rust/image";

const loader = ({ src, width }: { src: string; width: number }) =>
  `https://images.example.com/${src}?w=${width}`;

export function Cover({ file, title, blur }: { file: string; title: string; blur: string }) {
  return (
    <Image
      src={file}
      loader={loader}
      alt={`Cover of ${title}`}
      width={800}
      height={1200}
      placeholder="blur"
      blurDataURL={blur}
    />
  );
}
```

Without a `loader`, an address on another site doesn't load.

Every option is listed in the [Image reference](/docs/api-reference/components/image).
