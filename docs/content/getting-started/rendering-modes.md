Every page is turned into HTML on a server. What you choose is when.

| | Once, when you build | Again, for each request |
|---|---|---|
| **How** | Nothing to do. It's the default. | `"use bun"` on the first line. |
| **Good for** | Home pages, articles, docs, prices that change when you deploy. | Accounts, search results, baskets, live numbers. |
| **Speed** | As fast as opening a file. | As fast as your slowest query. |
| **Knows who is asking** | No. | Yes. Cookies, headers and the query string. |

## Once, when you build

This page is made during `bun run build` and saved as a file. Everyone gets the same one.

```tsx app/about/page.tsx
export default function AboutPage() {
  return <p>Made on {new Date().toDateString()}</p>;
}
```

```browser /about
Made on Mon Mar 02 2026
```

Open it a week later and it still says 2 March. That is exactly right for most pages, and surprising if you expected today's date.

## Again, for each request

Add one line and the page is made every time someone opens it.

```tsx app/clock/page.tsx
"use bun";

export default function ClockPage() {
  return <p>It is {new Date().toLocaleTimeString("en-GB")}</p>;
}
```

Write `"use bun"` above the imports, as the very first thing in the file.

## How to choose

Ask one question: **would two people, or the same person tomorrow, need to see something different?**

If not, leave the page alone. If so, add `"use bun"`. You need it for any page that:

- reads `searchParams`, cookies or headers
- shows data that changes between deploys
- has a form with an [`action.ts`](/docs/routing/action)
- is protected with a [`guard.ts`](/docs/routing/guard)
- calls [`redirect`](/docs/api-reference/router) or `notFound` depending on the request

If the page only has to be fresh now and then, [`export const revalidate`](/docs/guides/caching-and-ppr#keep-a-whole-page-in-front-of-your-server) lets a network keep it for a while.

> [!WARNING]
> In development, every page is made for each request, whichever you chose. If a page works with `bun run dev` but shows old or empty data after you build, a missing `"use bun"` is the usual reason.

## Mix the two

You often don't have to choose for the whole page. Keep the page as a file, and let one small component get the changing part from your [API](/docs/guides/api-routes):

```tsx components/stock.tsx
"use client";

import { useEffect, useState } from "react";

export function Stock({ id }: { id: string }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/stock/${id}`)
      .then((response) => response.json())
      .then((stock: { count: number }) => setCount(stock.count));
  }, [id]);

  return <p>{count === null ? "Checking stock" : `${count} left`}</p>;
}
```

## See what you got

The build prints a mark beside each page. A tick is a finished file, and `ƒ` is made for each request.

```text
✓ /
✓ /about
ƒ /clock [bun]
```
