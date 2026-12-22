Each function loads a font and gives you the class to use. Call it once, at the top of a file. [Use any font](/docs/getting-started/fonts) explains the steps.

## Google fonts

```tsx app/layout.tsx
import { Lora, Roboto_Mono } from "swift-rust/font/google";

const lora = Lora({ subsets: ["latin"], variable: true });
const mono = Roboto_Mono({ subsets: ["latin"], weight: [400, 700] });
```

The name is the font's name without spaces, or with underscores. [Find one in the font browser](/fonts).

## Your own files

```ts app/fonts.ts
import { localFont } from "swift-rust/font/local";

export const brand = localFont({
  src: [
    { path: "/fonts/Brand-Regular.woff2", weight: 400 },
    { path: "/fonts/Brand-Bold.woff2", weight: 700 },
    { path: "/fonts/Brand-Italic.woff2", weight: 400, style: "italic" },
  ],
  fallback: ["Georgia", "serif"],
});
```

`path` starts from `public`. For one file, `src` can be a single object.

## What you get back

| Field | What it is |
|---|---|
| `className` | A class that sets the font. |
| `variable` | A class that sets a CSS variable, such as `--font-lora`. |
| `style` | The same as `className`, for the `style` prop. |

## Options

| Option | Type | Default | What it does |
|---|---|---|---|
| `subsets` | list | `["latin"]` | The alphabets to load: `latin`, `latin-ext`, `cyrillic`, `greek`, `vietnamese`, `arabic`, `hebrew`. |
| `variable` | `boolean` | `false` | Loads one file with every weight, if the font has one. |
| `weight` | number or list | 400 to 700 | The weights to load. |
| `style` | `"normal"`, `"italic"`, or a list | `"normal"` | Add `"italic"` if you use it. |
| `display` | `string` | `"swap"` | `"swap"` shows another font until this one arrives. |
| `preload` | `boolean` | `true` | Loads it early. Turn it off for fonts used on few pages. |
| `fallback` | list | | Fonts to use until it arrives. |
