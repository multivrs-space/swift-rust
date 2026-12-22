`loading.tsx` is shown while a page is being made. The layout, menu and footer appear at once, and the page takes the placeholder's place when it is ready.

```tsx app/orders/loading.tsx
export default function Loading() {
  return <p>Fetching your orders</p>;
}
```

```tsx app/orders/page.tsx
"use bun";

import { listOrders } from "@/lib/orders";

export default async function OrdersPage() {
  const orders = await listOrders();
  return <h1>{orders.length} orders</h1>;
}
```

It covers the pages in its folder and in the folders inside it. The nearest one is used. It receives no props.

## When people see it

| Someone | They see it |
|---|---|
| opens the address, or presses Reload | While the page component waits. |
| follows a link inside your app | While anything waits: the page, or its loader. |

If the page is ready within about a tenth of a second, the placeholder is skipped, so quick pages don't flicker.

> [!NOTE]
> On the first visit, a slow `loader.ts` isn't covered, because the server waits for it before it sends anything. Load slow things in the page component to show the placeholder there too.

## For one part of a page

Wrap the slow part in React's `Suspense`. Everything around it is sent first.

```tsx app/books/[slug]/page.tsx
"use bun";

import { Suspense } from "react";
import { findBook, getReviews } from "@/lib/books";

async function Reviews({ id }: { id: number }) {
  const reviews = await getReviews(id);
  return <p>{reviews.length} reviews</p>;
}

export default async function BookPage({ params }: { params: { slug: string } }) {
  const book = await findBook(params.slug);
  return (
    <main>
      <h1>{book.title}</h1>
      <Suspense fallback={<p>Counting reviews</p>}>
        <Reviews id={book.id} />
      </Suspense>
    </main>
  );
}
```

## Good to know

- Pages without `"use bun"` are finished files, so there is nothing to wait for.
- Search engines get the finished page, not the placeholder.
- Once the placeholder has been sent, so has status 200. Call [`notFound()`](/docs/routing/not-found) and `redirect()` before the slow work if the status matters. Afterwards they still work for people, but the status stays 200.
- A page that a network may keep, because of `revalidate`, is sent in one piece.
