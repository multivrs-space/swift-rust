Two files make up most of an app. `page.tsx` is what someone sees at one address. `layout.tsx` is what stays around it.

## Make a page

Create a folder in `app` with the name you want in the address, and put a `page.tsx` in it. Export one component as the default.

```tsx app/about/page.tsx
export default function AboutPage() {
  return (
    <main>
      <h1>About us</h1>
      <p>We have sold books by the sea since 1988.</p>
    </main>
  );
}
```

```browser /about
### About us
We have sold books by the sea since 1988.
```

Folders can go inside folders. `app/about/team/page.tsx` answers at `/about/team`.

## The root layout

`app/layout.tsx` is the only layout you must have. It writes the `<html>` and `<body>` tags, and every page appears where you put `children`.

This is the place for things that belong on every page, such as the menu, the footer, and your global styles.

```tsx app/layout.tsx
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <a href="/">Home</a>
          <a href="/about">About</a>
        </nav>
        {children}
        <footer>Tide Books, Whitby</footer>
      </body>
    </html>
  );
}
```

## Layouts inside layouts

Give any folder its own `layout.tsx` to wrap only the pages in it. It doesn't replace the root layout. It sits inside it.

```tsx app/account/layout.tsx
import type { ReactNode } from "react";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="account">
      <aside>
        <a href="/account">Details</a>
        <a href="/account/orders">Orders</a>
      </aside>
      <main>{children}</main>
    </div>
  );
}
```

So opening `/account/orders` draws three things, from the outside in:

```tree
app/layout.tsx # The menu and footer
  account/layout.tsx # The side links
    orders/page.tsx # The list of orders
```

A layout stays in place while people move between its pages. An open menu stays open, and text typed in a search box is kept.

## Group pages without changing the address

Sometimes you want two pages to share a layout, but not part of an address. Put them in a folder with its name in parentheses. The name is left out of the address.

```tree
app/
  (shop)/
    layout.tsx # Used by both pages below
    books/
      page.tsx # `/books`
    gifts/
      page.tsx # `/gifts`
  help/
    page.tsx # `/help`, without the shop layout
```

## Common mistakes

- **The page isn't found.** The file must be called `page.tsx`, inside a folder. `app/about.tsx` does nothing.
- **"No default export".** Write `export default function`, not only `export function`.
- **Two `<html>` tags.** Only the root layout should write `<html>` and `<body>`.

Next, see how one page can serve [many addresses](/docs/getting-started/dynamic-pages).
