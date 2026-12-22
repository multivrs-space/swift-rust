Your pages run on the server, so they can go straight to the source. You don't need an API in between, and the browser receives finished HTML.

## In the page

Make the page `async` and wait for what you need.

```tsx app/books/page.tsx
import { listBooks } from "@/lib/books";

export default async function BooksPage() {
  const books = await listBooks();
  return (
    <ul>
      {books.map((book) => (
        <li key={book.id}>{book.title}</li>
      ))}
    </ul>
  );
}
```

`listBooks` can query a database, read a file, or call another service with `fetch`. Whatever is inside it stays on the server.

> [!NOTE]
> This page is made once, when you build. To get fresh data for every visitor, add `"use bun"`. See [When a page is made](/docs/getting-started/rendering-modes).

## With a loader

Use a `loader.ts` beside the page when you need to know about the request: the query string, a cookie, or a header. It also keeps the page itself free of data code.

```ts app/books/loader.ts
import type { LoaderContext } from "swift-rust/router";
import { searchBooks } from "@/lib/books";

export default async function loader(ctx: LoaderContext) {
  const query = String(ctx.searchParams.q ?? "");
  return { query, books: await searchBooks(query) };
}
```

```tsx app/books/page.tsx
"use bun";

import { useLoaderData } from "swift-rust/router";
import type loader from "./loader";

export default function BooksPage() {
  const { query, books } = useLoaderData<typeof loader>();
  return (
    <main>
      <form>
        <input name="q" defaultValue={query} aria-label="Search books" />
      </form>
      <ul>
        {books.map((book) => (
          <li key={book.id}>{book.title}</li>
        ))}
      </ul>
    </main>
  );
}
```

`useLoaderData<typeof loader>()` takes its type from the loader. If you rename a field there, your editor points out every place in the page that needs to change.

## Which one to use

| You need | Use |
|---|---|
| The same data for everyone | An `async` page |
| Something from the address, a cookie or a header | `loader.ts` with `"use bun"` |
| Data that changes while the page is open | A client component and an [API route](/docs/guides/api-routes) |

## Ask for several things at once

Waiting for one thing after another adds the times together. `Promise.all` starts them together, so you only wait for the slowest.

```tsx app/dashboard/page.tsx
"use bun";

import { getOrders, getVisitors } from "@/lib/stats";

export default async function DashboardPage() {
  const [orders, visitors] = await Promise.all([getOrders(), getVisitors()]);
  return (
    <p>
      {orders} orders from {visitors} visitors
    </p>
  );
}
```

## When data is missing or fails

Decide what each case means for the person reading. A missing book is a 404. A service that is down usually deserves a message, not a broken page.

```tsx app/books/[slug]/page.tsx
"use bun";

import { notFound } from "swift-rust/router";
import { findBook, getReviews } from "@/lib/books";

export default async function BookPage({ params }: { params: { slug: string } }) {
  const book = await findBook(params.slug);
  if (!book) notFound();

  const reviews = await getReviews(book.id).catch(() => null);
  return (
    <main>
      <h1>{book.title}</h1>
      <p>{reviews ? `${reviews.length} reviews` : "Reviews aren't available right now."}</p>
    </main>
  );
}
```

## If it is slow

Add a [`loading.tsx`](/docs/routing/loading) beside the page. The layout appears at once, with your placeholder where the page will be. To keep the slow answer for the next person, [remember the result](/docs/guides/caching-and-ppr).
