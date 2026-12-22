Styles work the way they do on any website: write CSS, import the file, and it applies. Tailwind CSS is set up for you if you kept the starter's defaults.

## Tailwind CSS

Tailwind gives you small classes that you combine in the markup. You don't have to name things or switch between files.

```tsx app/page.tsx
export default function HomePage() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-4xl font-bold">Books by the sea</h1>
      <a className="mt-6 inline-block rounded-full bg-orange-700 px-5 py-2 text-white" href="/books">
        Browse
      </a>
    </main>
  );
}
```

Keep your own colours and sizes in `globals.css`. Each one becomes a class: `--color-sea` gives you `bg-sea`, `text-sea` and `border-sea`.

```css app/globals.css
@import "tailwindcss";

@theme {
  --color-sea: #0b5563;
  --color-sand: #f3ece0;
  --radius-card: 1rem;
}
```

## Add Tailwind to a project without it

1. Install it.

   ```bash
   bun add -d tailwindcss @tailwindcss/postcss
   ```

2. Tell PostCSS to use it.

   ```js postcss.config.mjs
   export default {
     plugins: { "@tailwindcss/postcss": {} },
   };
   ```

3. Import it in your global styles.

   ```css app/globals.css
   @import "tailwindcss";
   ```

## Ordinary CSS

Import a CSS file from your root layout, and it applies to every page.

```tsx app/layout.tsx
import "./globals.css";
```

```css app/globals.css
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}
```

## CSS Modules

In a file that ends in `.module.css`, class names belong to that file only. Two components can both have a `.title` without affecting each other.

```css components/card.module.css
.card {
  padding: 1.5rem;
  border-radius: 1rem;
  background: #f3ece0;
}
```

```tsx components/card.tsx
import type { ReactNode } from "react";
import styles from "./card.module.css";

export function Card({ children }: { children: ReactNode }) {
  return <div className={styles.card}>{children}</div>;
}
```

## Ready-made components

[swift-rust ui](https://ui.multivrs.space) copies components into your project. The code is then yours to change.

```bash
bunx @swift-rust/ui add button card input
```

```tsx app/page.tsx
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return <Button>Browse books</Button>;
}
```

## Light and dark

Name your colours as variables, then change the variables. This follows the setting on each person's device:

```css app/globals.css
:root {
  --page: #ffffff;
  --text: #171717;
}

@media (prefers-color-scheme: dark) {
  :root {
    --page: #111111;
    --text: #f2f2f2;
  }
}

body {
  background: var(--page);
  color: var(--text);
}
```
