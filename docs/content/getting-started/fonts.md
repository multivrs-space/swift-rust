Import a Google font by name. Swift Rust downloads it when you build and serves it from your own site, so your visitors' browsers never contact Google.

## Use one font

Call the font once in your root layout, and put its class on `<html>`.

```tsx app/layout.tsx
import type { ReactNode } from "react";
import { Figtree } from "swift-rust/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: true });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={figtree.className}>
      <body>{children}</body>
    </html>
  );
}
```

- `subsets` chooses the alphabets to load. Add `"latin-ext"` for languages such as Polish and Turkish.
- `variable: true` loads one file that holds every weight, if the font has one.

Not sure which font? [Try them in the font browser](/fonts).

## Use two fonts

Each font also offers a CSS variable, named after it. Put the variables on `<html>`, and choose where each is used in your CSS.

```tsx app/layout.tsx
import type { ReactNode } from "react";
import { Figtree, Lora } from "swift-rust/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: true });
const lora = Lora({ subsets: ["latin"], variable: true });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${lora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

```css app/globals.css
body {
  font-family: var(--font-figtree), sans-serif;
}

h1,
h2 {
  font-family: var(--font-lora), serif;
}
```

With Tailwind CSS, connect them to its font classes instead. `font-sans` and `font-serif` then use your fonts.

```css app/globals.css
@theme inline {
  --font-sans: var(--font-figtree);
  --font-serif: var(--font-lora);
}
```

## Names with spaces

Write them with underscores, or as one word. "Playfair Display" is `Playfair_Display` or `PlayfairDisplay`.

Every font on Google Fonts is here, under the same names Next.js uses. For a font that Google doesn't have, use [your own font file](#your-own-font-file).

## Choose weights

A font without a variable version comes in separate files, and you get weights 400 to 700. Name the ones you use to load less:

```ts
const karla = Karla({ subsets: ["latin"], weight: [400, 700] });
```

## Your own font file

Put the file in `public/fonts` and describe it once.

```ts app/fonts.ts
import { localFont } from "swift-rust/font/local";

export const brand = localFont({
  src: { path: "/fonts/Brand.woff2", weight: "400 700" },
});
```

Then use `brand.className` in your layout, like any other font. `weight` is the weight in the file, or the range if it holds several.

> [!WARNING]
> Buying a font doesn't always let you put it on a website. Check its licence first.

## Good to know

- The first build that uses a font needs the internet. The files are then kept in `node_modules/.cache` for 30 days.
- If a font can't be downloaded, the build warns you and links to Google instead.

The [font functions reference](/docs/api-reference/components/font) lists every option.
