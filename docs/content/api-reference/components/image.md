It writes an `<img>`, with a blurred preview that shows until the picture arrives. [Show images well](/docs/getting-started/images) explains how to make the previews.

```tsx
import { Image } from "swift-rust/image";

<Image
  src="/photos/pier.jpg"
  alt="The pier at low tide"
  width={1600}
  height={1066}
  placeholder="blur"
  blurDataURL="data:image/webp;base64,…"
/>;
```

## Required

| Prop | Type | What it is |
|---|---|---|
| `src` | `string` | A path in `public`, or an address for your `loader`. |
| `alt` | `string` | What the picture shows. `""` if it is decoration. |
| `width` | `number` | The width of the file, in pixels. |
| `height` | `number` | The height of the file, in pixels. |
| `placeholder` | `"blur"` | Always `"blur"`. |
| `blurDataURL` | `string` | A tiny copy of the picture, starting with `data:`. |

## Optional

| Prop | Type | Default | What it does |
|---|---|---|---|
| `priority` | `boolean` | `false` | Loads at once. For the main picture at the top. |
| `sizes` | `string` | | How wide it is on screen, such as `"100vw"`. |
| `quality` | `number` | `75` | From 1 to 100. Passed to the loader. |
| `loader` | function | | Returns the address to load. |

Everything else, such as `className` and `style`, goes to the `<img>`.

## loader

Gets `{ src, width, quality }` and returns an address. It is needed for pictures on other sites.

```tsx
const loader = ({ src, width, quality }: { src: string; width: number; quality?: number }) =>
  `https://images.example.com${src}?w=${width}&q=${quality ?? 75}`;
```

## Errors

[SR0151](/docs/SR0151) means that `placeholder` or `blurDataURL` is missing, or that the preview is an ordinary address and doesn't start with `data:`.
