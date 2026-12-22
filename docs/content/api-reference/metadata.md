Return these from `metadata` or `generateMetadata`, in a page or a layout. Anything a page leaves out comes from the layouts around it.

```tsx app/about/page.tsx
import type { Metadata } from "swift-rust";

export const metadata: Metadata = {
  title: "About us",
  description: "A family bookshop on the harbour in Whitby.",
};
```

## The usual ones

| Field | What it does |
|---|---|
| `title` | The tab, and the heading in search results. |
| `description` | The text under that heading. |
| `metadataBase` | The address of your site. Lets you write short links in the other fields. |
| `openGraph` | The card shown when someone shares a link. |
| `twitter` | The same, for X. |
| `robots` | Whether search engines may list the page. |
| `alternates` | The main address, and other languages. |
| `icons` | Icons, if they aren't `app/favicon.ico` or `app/favicon.svg`. |

## title

| Write | You get |
|---|---|
| `"About us"` | The text, placed in the template of a layout, if there is one. |
| `{ template: "%s · Tide Books", default: "Tide Books" }` | In a layout: a pattern for the pages inside. |
| `{ absolute: "Welcome" }` | Exactly this text, without the template. |

## openGraph and twitter

```tsx
export const metadata = {
  openGraph: {
    title: "Tide Books",
    description: "New and second-hand books by the sea.",
    url: "/",
    siteName: "Tide Books",
    locale: "en_GB",
    type: "website",
    images: [{ url: "/share.png", width: 1200, height: 630, alt: "The shop front" }],
  },
  twitter: { card: "summary_large_image", creator: "@tidebooks" },
};
```

## robots

```tsx
export const metadata = {
  robots: { index: false, follow: true },
};
```

## alternates

```tsx
export const metadata = {
  alternates: {
    canonical: "/books",
    languages: { fr: "/fr/livres" },
  },
};
```

## Others

| Field | What it does |
|---|---|
| `applicationName` | The name of the app. |
| `authors`, `creator`, `publisher` | Who made it. |
| `keywords`, `category` | Subjects. Most search engines ignore them. |
| `manifest` | The address of a web app manifest in `public`. You don't need this with a [`manifest.ts`](/docs/routing/site-files). |
| `verification` | Codes that prove to a search engine that the site is yours. |
| `appleWebApp` | How it looks when saved to an iPhone's home screen. |
| `formatDetection` | Stops phones from turning numbers into links. |
| `other` | Any other `<meta>` tags, by name. |

## generateMetadata

Works the values out. It can be `async`, and gets the same `params` and `searchParams` as the page.

```tsx app/books/[slug]/page.tsx
import type { Metadata } from "swift-rust";
import { findBook } from "@/lib/books";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const book = await findBook(params.slug);
  return { title: book.title, description: book.summary };
}
```

A file can't have both `metadata` and `generateMetadata`.

## viewport

Colours and zoom are a separate export.

```tsx app/layout.tsx
import type { Viewport } from "swift-rust";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};
```

Width and zoom are already set well. Don't turn zooming off, because people need it to read.
