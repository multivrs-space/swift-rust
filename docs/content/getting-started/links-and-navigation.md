Use `Link`, or an ordinary `<a>`. Both fetch the next page in the background and swap it in, so the browser never goes blank and your layout stays where it is.

```tsx app/page.tsx
import { Link } from "swift-rust";

export default function HomePage() {
  return (
    <nav>
      <Link href="/books">Books</Link>
      <Link href="/about">About</Link>
    </nav>
  );
}
```

If JavaScript hasn't loaded, they are still normal links.

## Get the next page early

When someone points at a link, the page behind it is fetched before they click. By the time they do, it is usually there. Turn it off for one link if its page is expensive to make:

```tsx
<Link href="/reports/yearly" prefetch={false}>
  Yearly report
</Link>
```

[Prefetching and transitions](/docs/guides/page-transitions) shows how to change this for the whole site.

## Show which page is open

`usePathname` returns the current address. It changes as people move around, so the menu has to be a component that runs in the browser.

Set `aria-current` rather than only a class. It gives you something to style, and it tells screen readers too.

```tsx components/menu.tsx
"use client";

import { usePathname } from "swift-rust/router";

const PAGES = [
  { href: "/", name: "Home" },
  { href: "/books", name: "Books" },
];

export function Menu() {
  const pathname = usePathname();
  return (
    <nav>
      {PAGES.map((page) => (
        <a
          key={page.href}
          href={page.href}
          aria-current={pathname === page.href ? "page" : undefined}
        >
          {page.name}
        </a>
      ))}
    </nav>
  );
}
```

```css app/globals.css
nav a[aria-current="page"] {
  font-weight: 600;
}
```

## Go somewhere from code

Use a link whenever a person chooses to go somewhere. Use `useRouter` when your code decides, for example after a timer or a finished task.

```tsx components/close-button.tsx
"use client";

import { useRouter } from "swift-rust/router";

export function CloseButton() {
  const router = useRouter();
  return (
    <button type="button" onClick={() => router.push("/")}>
      Close
    </button>
  );
}
```

| Method | What it does |
|---|---|
| `push(url)` | Goes to a page. |
| `replace(url)` | Goes to a page, and the Back button skips the current one. |
| `back()` and `forward()` | The same as the browser's buttons. |
| `refresh()` | Makes the current page again on the server. What people have typed is kept. |
| `prefetch(url)` | Fetches a page now, to open it later. |

On the server, use [`redirect`](/docs/api-reference/router) instead.

## Keep the scroll position

Going to a new page starts at the top. For filters and tabs that change the address but not really the page, keep the position:

```tsx
<Link href="/books?sort=price" scroll={false}>
  Cheapest first
</Link>
```

## Links to other sites

An address on another site always loads normally. Links with `target="_blank"` and downloads do too.
