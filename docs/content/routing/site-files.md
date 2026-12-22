Put these at the top of `app`, except the last one.

## robots.ts

Answers at `/robots.txt`.

```ts app/robots.ts
import type { MetadataRoute } from "swift-rust";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/account" },
    sitemap: "https://tidebooks.com/sitemap.xml",
  };
}
```

## sitemap.ts

Answers at `/sitemap.xml`. It can be `async`.

```ts app/sitemap.ts
import type { MetadataRoute } from "swift-rust";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://tidebooks.com/", changeFrequency: "weekly", priority: 1 },
    { url: "https://tidebooks.com/about", lastModified: "2026-03-02" },
  ];
}
```

## manifest.ts

Describes your app to phones, for people who add it to their home screen. It answers at `/manifest.webmanifest`, and every page links to it.

```ts app/manifest.ts
import type { MetadataRoute } from "swift-rust";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tide Books",
    short_name: "Tide",
    start_url: "/",
    display: "standalone",
    icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
```

All three files are made during the build.

## i18n.ts

Puts the visitor's language in `ctx.locals` as `locale`.

```ts app/i18n.ts
export const i18n = {
  locales: ["en", "fr"],
  defaultLocale: "en",
  strategy: "header",
};
```

| Field | What it does |
|---|---|
| `locales` | The languages you have. |
| `defaultLocale` | Used when nothing else fits. |
| `strategy` | `"header"` for the browser's language, or `"cookie"` for a cookie called `locale`. |
| `resolve` | Your own function, in place of a strategy. It gets the request and returns a language. |

See [More than one language](/docs/guides/languages), which also shows how to tell TypeScript about `locale`.

## prefetch.ts

```ts app/prefetch.ts
export const strategy = "viewport";
export const margin = "300px";
```

`strategy` is `"hover"`, `"viewport"` or `"none"`. `margin` is how far outside the screen a link may be, for `"viewport"`.

## pending.tsx

A component to show while the next page loads, if it takes longer than about 120 milliseconds.

```tsx app/pending.tsx
export default function Pending() {
  return <div className="loading-bar" />;
}
```

## transition.tsx

```tsx app/transition.tsx
export const type = "slide";
export const duration = 250;
```

`type` is `"fade"`, `"slide"` or `"none"`. `duration` is in milliseconds. [Prefetching and transitions](/docs/guides/page-transitions) shows all three files together.

## instrumentation.ts

This one goes beside `app`: in `src`, or at the top of the project.

```ts instrumentation.ts
export function register() {
  console.log("The server is starting");
}

export function onRequestError(error: Error, request: Request) {
  console.error(request.url, error);
}
```

| Function | When it runs |
|---|---|
| `register` | Once, when the server starts. Connect to monitoring here. |
| `onRequestError` | Each time a request fails. |
