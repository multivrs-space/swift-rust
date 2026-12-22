Two different things go wrong. Something **isn't there**, which is normal and needs a helpful page. Or something **breaks**, which you want to catch early and find out about.

## Your 404 page

Write `not-found.tsx` at the top of `app`. People see it for any address that matches nothing.

```tsx app/not-found.tsx
export default function NotFound() {
  return (
    <main>
      <h1>We can't find that page</h1>
      <p>It may have moved. The books are all here:</p>
      <a href="/books">Browse books</a>
    </main>
  );
}
```

## When an item is missing

Call `notFound()` as soon as you know. Nothing after it runs, and the visitor gets status 404 with the page above.

```tsx app/books/[slug]/page.tsx
"use bun";

import { notFound } from "swift-rust/router";
import { findBook } from "@/lib/books";

export default async function BookPage({ params }: { params: { slug: string } }) {
  const book = await findBook(params.slug);
  if (!book) notFound();
  return <h1>{book.title}</h1>;
}
```

It also works in `loader.ts` and `guard.ts`.

A part of your site can have its own message. Put a `not-found.tsx` in `app/books`, and it is used when a page in that folder calls `notFound()`.

## When a page has moved

Keep the old address, and send people on. Search engines follow `permanentRedirect` and update their results.

```tsx app/shop/page.tsx
import { permanentRedirect } from "swift-rust/router";

export default function OldShopPage() {
  permanentRedirect("/books");
}
```

## Expect the things that fail

If a service you depend on is down, the rest of the page is often still useful. Catch the failure where it happens, and say what is missing.

```tsx app/orders/page.tsx
"use bun";

import { listOrders } from "@/lib/orders";

export default async function OrdersPage() {
  const orders = await listOrders().catch((error) => {
    console.error("Could not load orders", error);
    return null;
  });

  if (!orders) {
    return (
      <main>
        <h1>Orders</h1>
        <p>We can't load your orders right now. Nothing is lost. Try again in a minute.</p>
      </main>
    );
  }
  return <h1>{orders.length} orders</h1>;
}
```

## Catch everything else

You can't predict every failure. `error.tsx` is shown when a page breaks in a way you didn't expect, inside the layouts around it.

```tsx app/error.tsx
"use client";

export default function PageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main>
      <h1>Something went wrong</h1>
      <p>It's our fault, not yours. If it keeps happening, tell us this number: {error.digest}</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
```

Visitors never see the real message of an error from the server. They get a number, `error.digest`, and your log has the same number beside the real error. [error.tsx](/docs/routing/error) has the details.

## Keep one part from breaking the rest

`error.tsx` replaces the whole page. To lose only one component when it fails in the browser, wrap it in a React error boundary.

```tsx components/safely.tsx
"use client";

import { Component, type ReactNode } from "react";

export class Safely extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <p>This part didn't load. Reload the page to try again.</p>;
    return this.props.children;
  }
}
```

## Find out when it happens

`instrumentation.ts` goes beside `app`, not inside it. `onRequestError` is called for each request that fails, which is the place to tell your error service.

```ts instrumentation.ts
export function onRequestError(error: Error, request: Request) {
  console.error(`${request.url} failed`, error);
}
```

## Reading an error in development

The dev server shows the file, the line, and often what to do. If there is a code such as `SR0151`, add it to the address of these docs, or find it in [Error codes](/docs/api-reference/errors).
