If your app uses the App Router, most of it moves without changes. Folders, layouts, pages and `"use client"` work the same way. This page covers the rest.

## Move the files

1. Make a new app beside the old one.

   ```bash
   bun create swift-rust@latest my-app --minimal --yes --install
   ```

2. Copy `app`, `components`, `lib` and `public` into it. In the new app, `app` is inside `src`.

3. Replace the imports, using the table below.

4. Start it with `bun run dev`, and open each kind of page.

5. Build it and check again.

## Rename the imports

| Next.js | Swift Rust |
|---|---|
| `next/link` | `swift-rust/link` |
| `next/image` | `swift-rust/image` |
| `next/font/google` | `swift-rust/font/google` |
| `next/font/local` | `swift-rust/font/local` |
| `next/script` | `swift-rust/script` |
| `next/navigation` | `swift-rust/router` |
| `next/cache` | `swift-rust/cache` |
| `middleware.ts` | `app/proxy.ts` |
| `NEXT_PUBLIC_` | `SWIFT_RUST_PUBLIC_` |

## What works differently

**Pages are files unless you say otherwise.** Next.js notices when a page reads cookies or `searchParams`, and makes it for each request. Here you write `"use bun"` yourself. `export const dynamic = "force-dynamic"` and `export const revalidate` work too.

```tsx app/search/page.tsx
"use bun";

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  return <h1>Results for {searchParams.q}</h1>;
}
```

**`params` and `searchParams` are plain objects.** You don't await them.

**Cookies come from the request.** There is no `cookies()` or `headers()`. Read them in a [loader](/docs/routing/loader).

```ts app/account/loader.ts
import type { LoaderContext } from "swift-rust/router";

export default function loader(ctx: LoaderContext) {
  return { theme: ctx.cookies.get("theme") };
}
```

**Route handlers get one object.** `request` is in it, and so is `body`, which is already parsed.

```ts app/api/todos/route.ts
import type { RouteHandler } from "swift-rust/router";

export const POST: RouteHandler = async ({ body, params }) => Response.json({ body, params });
```

**Every image needs a preview.** `Image` requires `placeholder="blur"` and a `blurDataURL`. [A short script](/docs/getting-started/images) makes them.

## What isn't there yet

- `loading.tsx` for a slow `loader.ts` on the first load
- `opengraph-image.tsx`. Put a finished picture in `public` instead.
- Smaller versions of your images, unless you deploy to Vercel
- The Pages Router. Move each page into a folder in `app` first.

[What doesn't work yet](/docs/api-reference/limits) has the full list. Read it before you decide to move an app that people depend on.
