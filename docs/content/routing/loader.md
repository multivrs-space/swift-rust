`loader.ts` runs on the server before the page beside it. The page reads what it returned with [`useLoaderData`](/docs/api-reference/hooks).

```ts app/books/loader.ts
import type { LoaderContext } from "swift-rust/router";
import { searchBooks } from "@/lib/books";

export default async function loader(ctx: LoaderContext) {
  return searchBooks(String(ctx.searchParams.q ?? ""));
}
```

```tsx app/books/page.tsx
"use bun";

import { useLoaderData } from "swift-rust/router";
import type loader from "./loader";

export default function BooksPage() {
  const books = useLoaderData<typeof loader>();
  return <p>{books.length} books</p>;
}
```

## What it receives

[The request](/docs/api-reference/request): the address, cookies, headers, and anything a guard left in `ctx.locals`.

## What it can do

- **Return data.** Any value works for components that stay on the server.
- **Call [`notFound()`](/docs/api-reference/router)** when the item doesn't exist.
- **Call [`redirect()`](/docs/api-reference/router)** to send the visitor elsewhere.

After those two calls, nothing below them runs.

## Several loaders

A loader in an outer folder also runs for the pages inside. All of them start at the same time. `useLoaderData` gives you the innermost one.

If one needs what the loader above it returned, wait for `ctx.parent()`:

```ts app/account/orders/loader.ts
import type { LoaderContext } from "swift-rust/router";
import { listOrders } from "@/lib/orders";

export default async function loader(ctx: LoaderContext) {
  const account = await ctx.parent<{ id: number }>();
  return account ? listOrders(account.id) : [];
}
```

This loader now takes as long as both together, so only do it when you have to.

## Without `"use bun"`

The loader runs once, during the build. There is no visitor then, so cookies and `searchParams` are empty.
