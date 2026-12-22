Import these from `swift-rust/router`. They work in client components. The first two work in pages too.

| Hook | What it gives you |
|---|---|
| [`useLoaderData`](#useloaderdata) | What the loader returned |
| [`useActionData`](#useactiondata) | What the action returned |
| [`usePathname`](#usepathname) | The address, without the part after `?` |
| [`useSearchParams`](#usesearchparams) | The part after `?` |
| [`useParams`](#useparams) | The parts in square brackets |
| [`useRouter`](#userouter) | Functions for going to other pages |

## useLoaderData

What the page's [`loader.ts`](/docs/routing/loader) returned. `typeof loader` gives it the right type.

```tsx app/books/page.tsx
"use bun";

import { useLoaderData } from "swift-rust/router";
import type loader from "./loader";

export default function BooksPage() {
  const books = useLoaderData<typeof loader>();
  return <p>{books.length} books</p>;
}
```

## useActionData

What the page's [`action.ts`](/docs/routing/action) returned. It is `undefined` until someone sends the form.

```tsx
const result = useActionData<typeof action>();
```

## usePathname

```tsx components/menu-link.tsx
"use client";

import { usePathname } from "swift-rust/router";

export function MenuLink({ href, name }: { href: string; name: string }) {
  const current = usePathname() === href;
  return (
    <a href={href} aria-current={current ? "page" : undefined}>
      {name}
    </a>
  );
}
```

At `/books?q=sea` it returns `/books`.

## useSearchParams

Returns a standard [URLSearchParams](https://developer.mozilla.org/docs/Web/API/URLSearchParams), for reading only.

```tsx components/results-title.tsx
"use client";

import { useSearchParams } from "swift-rust/router";

export function ResultsTitle() {
  const query = useSearchParams().get("q");
  return <h1>{query ? `Results for ${query}` : "All books"}</h1>;
}
```

To change them, go to a new address with `useRouter`.

## useParams

```tsx components/book-tag.tsx
"use client";

import { useParams } from "swift-rust/router";

export function BookTag() {
  const { slug } = useParams<{ slug: string }>();
  return <span>{slug}</span>;
}
```

## useRouter

```tsx components/cancel.tsx
"use client";

import { useRouter } from "swift-rust/router";

export function Cancel() {
  const router = useRouter();
  return (
    <button type="button" onClick={() => router.back()}>
      Cancel
    </button>
  );
}
```

| Function | What it does |
|---|---|
| `push(url, options)` | Goes to a page. |
| `replace(url, options)` | Goes to a page without adding to the history. |
| `back()`, `forward()` | Moves through the history. |
| `refresh()` | Makes the current page again on the server. Component state is kept. |
| `prefetch(url)` | Gets a page ready. |

`{ scroll: false }` as the options keeps the scroll position.

## React's own hooks

`useState`, `useEffect`, `useActionState` and the rest come from `react`, and work as they do everywhere else.
