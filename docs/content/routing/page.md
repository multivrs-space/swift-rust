A page is a component, exported as the default from a file called `page.tsx`. It makes its folder into an address.

```tsx app/about/page.tsx
export default function AboutPage() {
  return <h1>About us</h1>;
}
```

## What it receives

| Prop | What it is |
|---|---|
| `params` | The parts of the address in square brackets. |
| `searchParams` | The part after `?`. Only with `"use bun"`. |

Both are plain objects. You don't need to await them.

```tsx app/books/[slug]/page.tsx
"use bun";

import type { PageProps } from "swift-rust/router";

export default function BookPage({ params, searchParams }: PageProps<{ slug: string }>) {
  return (
    <p>
      {params.slug}, sorted by {String(searchParams.sort ?? "title")}
    </p>
  );
}
```

A page may be `async`.

## First lines

Write these at the very top, above the imports.

| Line | What it does |
|---|---|
| `"use bun"` | Makes the page for each request. |
| `"use guard"` | Runs the [guards](/docs/routing/guard) for this page. |
| `"use client"` | Runs the whole page in the browser too. Prefer smaller components. |

## What else it can export

| Export | What it does |
|---|---|
| `metadata` | The [title, description and more](/docs/api-reference/metadata). |
| `generateMetadata` | The same, worked out from `params`. |
| `viewport` | The theme colour and zoom settings. |
| `generateStaticParams` | The list of addresses to make during the build. |

## generateStaticParams

Return one object for each page. Its names match the folders in brackets.

```tsx app/books/[slug]/page.tsx
export async function generateStaticParams() {
  return [{ slug: "slack-water" }, { slug: "the-sea-wall" }];
}
```

For `[...path]`, give a list: `{ path: ["guides", "forms"] }`.

> [!WARNING]
> In the finished build, addresses that aren't in this list are a 404. To allow any address, leave this function out and use `"use bun"`.
