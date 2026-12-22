A shop doesn't have a file for each book. It has one page, and the address says which book to show.

## Read part of the address

Put a folder name in square brackets. It matches anything in that position, and your page receives the text as `params`.

```tsx app/books/[slug]/page.tsx
import { findBook } from "@/lib/books";

export default async function BookPage({ params }: { params: { slug: string } }) {
  const book = await findBook(params.slug);
  return (
    <main>
      <h1>{book.title}</h1>
      <p>by {book.author}</p>
    </main>
  );
}
```

```browser /books/slack-water
### Slack Water
by R. Holm
```

The word in the brackets is the name you read. For `[slug]` it is `params.slug`, and for `[id]` it is `params.id`. The value is always text, so turn it into a number yourself if you need one.

## Tell the build which addresses exist

You now have a choice about when these pages are made.

**When you build.** If you know every book in advance, list them with `generateStaticParams`. Each becomes a finished file, which is as fast as a page can be.

```tsx app/books/[slug]/page.tsx
import { findBook, listBooks } from "@/lib/books";

export async function generateStaticParams() {
  const books = await listBooks();
  return books.map((book) => ({ slug: book.slug }));
}

export default async function BookPage({ params }: { params: { slug: string } }) {
  const book = await findBook(params.slug);
  return <h1>{book.title}</h1>;
}
```

**When someone asks.** If books are added all the time, leave `generateStaticParams` out and start the file with `"use bun"`. Any address works, including ones that didn't exist when you built.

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

> [!WARNING]
> With `generateStaticParams`, an address you didn't list is a 404 in the finished build, even with `"use bun"`. It still works in development, so check this before you go live.

## More than one part

Each folder can have its own brackets. All the values arrive together.

```tsx app/[country]/[city]/page.tsx
export default function CityPage({ params }: { params: { country: string; city: string } }) {
  return (
    <h1>
      {params.city}, {params.country}
    </h1>
  );
}
```

## Match any number of parts

Three dots catch everything that follows. The value is a list.

```tsx app/files/[...path]/page.tsx
export default function FilePage({ params }: { params: { path: string[] } }) {
  return <p>{params.path.join(" → ")}</p>;
}
```

```browser /files/photos/2026/pier.jpg
photos → 2026 → pier.jpg
```

Use two pairs of brackets, `[[...path]]`, to match `/files` itself as well. `params.path` is then missing.

## Which page wins

When several folders could match, the most exact one is used. With the folders below, `/books/new` opens the first.

```tree
app/
  books/
    new/
      page.tsx # Only `/books/new`
    [slug]/
      page.tsx # Any other book
    [...rest]/
      page.tsx # Anything deeper
```
