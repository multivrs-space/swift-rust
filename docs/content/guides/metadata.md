Every page has a part that people don't see on the page itself. It decides the text in the browser tab, the result in a search engine, and the card that appears when someone shares a link.

## Title and description

Export `metadata` from a page or a layout.

```tsx app/about/page.tsx
export const metadata = {
  title: "About us",
  description: "A family bookshop on the harbour in Whitby, open since 1988.",
};

export default function AboutPage() {
  return <h1>About us</h1>;
}
```

Write a description for a person deciding whether to click: one or two sentences, up to about 150 letters, different on every page.

## Add your name to every title

Set a template once in the root layout. `%s` is replaced by each page's title.

```tsx app/layout.tsx
export const metadata = {
  metadataBase: new URL("https://tidebooks.com"),
  title: { template: "%s · Tide Books", default: "Tide Books" },
  description: "New and second-hand books by the sea.",
};
```

"About us" becomes "About us · Tide Books". Pages without a title use the default.

`metadataBase` is the address of your finished site. Links to pictures need a full address, and it lets you write them short.

## When it depends on the data

Export a function called `generateMetadata` instead. It gets the same `params` as the page.

```tsx app/books/[slug]/page.tsx
import { findBook } from "@/lib/books";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const book = await findBook(params.slug);
  return {
    title: book.title,
    description: book.summary,
    openGraph: { images: [book.cover] },
  };
}
```

## The picture on shared links

Messaging apps and social networks show `openGraph.images`. Make it 1200 by 630 pixels, keep words large, and put the file in `public`.

```tsx app/page.tsx
export const metadata = {
  title: "Tide Books",
  openGraph: {
    title: "Tide Books",
    description: "New and second-hand books by the sea.",
    images: [{ url: "/share.png", width: 1200, height: 630, alt: "The shop front at dusk" }],
  },
  twitter: { card: "summary_large_image" },
};
```

Other sites remember these pictures for days. If you change one, give the file a new name.

## The icon in the tab

Put `favicon.ico` or `favicon.svg` in `app`, and it is used everywhere.

## Tell search engines what to read

`robots.ts` says what they may visit. `sitemap.ts` lists your pages, so that none are missed.

```ts app/robots.ts
export default function robots() {
  return {
    rules: { userAgent: "*", disallow: "/account" },
    sitemap: "https://tidebooks.com/sitemap.xml",
  };
}
```

```ts app/sitemap.ts
import { listBooks } from "@/lib/books";

export default async function sitemap() {
  const books = await listBooks();
  return [
    { url: "https://tidebooks.com/" },
    { url: "https://tidebooks.com/about" },
    ...books.map((book) => ({
      url: `https://tidebooks.com/books/${book.slug}`,
      lastModified: book.updated,
    })),
  ];
}
```

> [!WARNING]
> `robots.ts` is a request, not a lock. To keep a page private, [protect it](/docs/guides/protect-pages).

To keep one page out of search results, add `robots: { index: false }` to its metadata.

## Extra facts for search engines

Search engines can show prices, ratings and dates if you describe them in a format called JSON-LD. Return it from `seo.tsx` beside the page.

```tsx app/books/[slug]/seo.tsx
import type { LoaderContext } from "swift-rust/router";
import { findBook } from "@/lib/books";

export default async function seo(ctx: LoaderContext) {
  const book = await findBook(String(ctx.params.slug));
  return {
    canonical: `https://tidebooks.com/books/${book.slug}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Book",
      name: book.title,
      author: { "@type": "Person", name: book.author },
    },
  };
}
```

## Check the result

Look at the page's source in your browser and find the `<head>`. For the card, paste your link into a message to yourself before you announce it anywhere.

[Every metadata field](/docs/api-reference/metadata) is listed in the reference.
