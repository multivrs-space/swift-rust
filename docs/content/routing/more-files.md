Each of these sits beside a page and does one job. All of them run with the page, so for each request the page needs `"use bun"`, except where it says otherwise.

## schema.ts

Converts the text in the address before your loader and page use it. Export `params`, `searchParams`, or both.

```ts app/books/schema.ts
import { z } from "zod";

export const searchParams = z.object({
  page: z.coerce.number().int().min(1).catch(1),
});
```

With this, `ctx.searchParams.page` is the number `3`, not the text `"3"`.

Any object with a `safeParse` function works. If a value doesn't fit, the visit isn't stopped. Your code gets the original text. Use `.catch()`, as above, to always have something sensible.

## state.ts

Writes data into the page for scripts in the browser to read, from `window.__SR_STATE__`.

```ts app/map/state.ts
import type { RouteRequest } from "swift-rust/router";

export default function state(ctx: RouteRequest) {
  return { units: ctx.cookies.get("units") ?? "metric" };
}
```

> [!WARNING]
> Everyone can read this in the page's source. For a client component, passing props is simpler and clearer.

## seo.tsx

Adds to the page's `<head>` using the loader's data, which is in `ctx.data`.

```tsx app/books/[slug]/seo.tsx
import type { LoaderContext } from "swift-rust/router";
import type { Book } from "@/lib/books";

export default function seo(ctx: LoaderContext & { data: Book }) {
  return {
    canonical: `https://tidebooks.com/books/${ctx.data.slug}`,
    jsonLd: { "@context": "https://schema.org", "@type": "Book", name: ctx.data.title },
  };
}
```

| Field | What it adds |
|---|---|
| `title`, `description` | The same as in `metadata`. Choose one place. |
| `canonical` | The main address of a page that has several. |
| `robots` | Instructions such as `"noindex"`. |
| `openGraph` | An object of names and values, for shared links. |
| `alternates` | The page in other languages: `[{ hreflang, href }]`. |
| `jsonLd` | One or more facts in the schema.org format. |

## revalidate.ts

Says how long a network or web server in front of your app may reuse the page.

```ts app/news/revalidate.ts
export default function revalidate() {
  return { ttl: 60, tags: ["news"] };
}
```

| `ttl` | Meaning |
|---|---|
| A number | Reuse it for that many seconds. |
| `0` | Never keep it. |
| `false` | Keep it for a year. |

`tags` are sent along as a header, for networks that can clear pages by label. [Remember slow work](/docs/guides/caching-and-ppr) explains when this helps.

## config.ts

Settings for the pages in a folder and in the folders inside it.

```ts app/news/config.ts
export const config = {
  headers: { "x-frame-options": "DENY" },
  revalidate: 60,
};
```

| Setting | What it does |
|---|---|
| `headers` | Headers to send with the pages. This also works for pages made during the build. |
| `revalidate` | Makes the pages on request, and lets a network keep them for that many seconds. |

A setting in an inner folder replaces the same one from further out.

## variant.tsx

Shows different versions of a page to different people, to find out which works better. It goes beside `page.tsx`, and one of its versions is shown in place of the page.

```tsx app/pricing/variant.tsx
import type { RouteRequest } from "swift-rust/router";

export const variants = {
  short: () => import("./variants/short"),
  long: () => import("./variants/long"),
};

export const assign = (ctx: RouteRequest) => ctx.cookies.get("pricing") ?? "short";
```

`variants` names the versions. Each one is a file with a component as its default export. `assign` returns the name to show. If it returns nothing you listed, the first one is shown.

Choose the version from something that stays the same, such as a cookie, so that people don't see the page change between visits.
