Analytics, chat boxes and maps usually come as a `<script>` to paste in. Where you put it decides how much it slows your page.

## On every page

Use `Script` in the root layout, after your content. It lets the page appear first.

```tsx app/layout.tsx
import type { ReactNode } from "react";
import { Script } from "swift-rust";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script src="https://stats.example.com/script.js" data-site="tidebooks" />
      </body>
    </html>
  );
}
```

`Script` writes an ordinary script tag. Every attribute you give it, such as `data-site`, is kept.

## A few lines of your own

Put them inside as text.

```tsx app/layout.tsx
<Script id="stats-setup">{`
  window.stats = window.stats || [];
  window.stats.push(["site", "tidebooks"]);
`}</Script>
```

> [!WARNING]
> Never build this text from something a visitor typed. It runs as code.

## After everything else

A chat box can wait until the page and its pictures have loaded.

```tsx app/layout.tsx
<Script src="https://chat.example.com/widget.js" strategy="lazyOnload" />
```

## Only when it's needed

A map at the bottom of one page shouldn't slow down every page. Load it from a client component when someone gets there.

```tsx components/shop-map.tsx
"use client";

import { useEffect, useRef, useState } from "react";

export function ShopMap() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setNear(true);
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} style={{ height: 400 }}>
      {near && <iframe title="Map of the shop" src="https://maps.example.com/tidebooks" />}
    </div>
  );
}
```

## Count page views

Links swap the page without loading it again, so a script that counts once per load misses most views. Tell it when the address changes.

```tsx components/page-views.tsx
"use client";

import { useEffect } from "react";
import { usePathname } from "swift-rust/router";

declare global {
  interface Window {
    stats?: unknown[];
  }
}

export function PageViews() {
  const pathname = usePathname();
  useEffect(() => {
    window.stats?.push(["view", pathname]);
  }, [pathname]);
  return null;
}
```

Put `<PageViews />` in the root layout. Many services do this themselves, so check that views aren't counted twice.

## From a package

If the service has an npm package, prefer it. It is built with your app, it can't change behind your back, and there is one less site to wait for.
