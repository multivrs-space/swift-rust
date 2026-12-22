The part of an address after `?` is the best place to keep a search, a filter or a page number. People can share it, bookmark it, and go back to it.

## Read them

A page receives them as `searchParams`. The page must start with `"use bun"`, or it is always made without any.

```tsx app/books/page.tsx
"use bun";

import { searchBooks } from "@/lib/books";

export default async function BooksPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q ?? "";
  const books = await searchBooks(query);
  return (
    <main>
      <form>
        <input type="search" name="q" defaultValue={query} aria-label="Search books" />
        <button type="submit">Search</button>
      </form>
      <p>
        {books.length} books{query && ` for “${query}”`}
      </p>
    </main>
  );
}
```

A form without `method` puts its fields in the address, so searching for "sea" opens `/books?q=sea`. That is the whole search box. It needs no JavaScript.

## Turn text into numbers

Everything in an address is text, and people can type anything. A `schema.ts` beside the page converts the values before your loader sees them.

```ts app/books/schema.ts
import { z } from "zod";

export const searchParams = z.object({
  q: z.string().default(""),
  page: z.coerce.number().int().min(1).catch(1),
  sort: z.enum(["title", "price"]).catch("title"),
});
```

```ts app/books/loader.ts
import type { LoaderContext } from "swift-rust/router";
import type { z } from "zod";
import { searchBooks } from "@/lib/books";
import type { searchParams } from "./schema";

export default function loader(ctx: LoaderContext) {
  const { q, page, sort } = ctx.searchParams as z.infer<typeof searchParams>;
  return searchBooks(q, { page, sort });
}
```

> [!WARNING]
> Use `.catch()` for every value. If a schema fails, the page still runs and gets the original text. With `.catch()`, a wrong value becomes a sensible one instead.

## Page numbers

Make them links, not buttons. People can then open one in a new tab, and search engines can follow them.

```tsx components/pages.tsx
import { Link } from "swift-rust";

export function Pages({ query, page, last }: { query: string; page: number; last: number }) {
  const to = (number: number) => `/books?${new URLSearchParams({ q: query, page: `${number}` })}`;
  return (
    <nav aria-label="Pages">
      {page > 1 && <Link href={to(page - 1)}>Previous</Link>}
      <span>
        Page {page} of {last}
      </span>
      {page < last && <Link href={to(page + 1)}>Next</Link>}
    </nav>
  );
}
```

`URLSearchParams` takes care of spaces and symbols in the search.

## Search while someone types

Change the address from a client component. `replace` keeps each letter out of the browser's history, and `scroll: false` keeps the page where it is.

```tsx components/live-search.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "swift-rust/router";

export function LiveSearch() {
  const router = useRouter();
  const current = useSearchParams().get("q") ?? "";
  const [text, setText] = useState(current);

  useEffect(() => {
    if (text === current) return;
    const timer = setTimeout(() => {
      router.replace(`/books?${new URLSearchParams({ q: text })}`, { scroll: false });
    }, 250);
    return () => clearTimeout(timer);
  }, [text, current, router]);

  return (
    <input
      type="search"
      aria-label="Search books"
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  );
}
```

It waits a quarter of a second after the last letter, so typing "seaside" makes one request rather than seven.
