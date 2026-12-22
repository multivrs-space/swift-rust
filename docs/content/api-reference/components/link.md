The layouts that both pages share stay in place, and only the rest is replaced.

```tsx
import { Link } from "swift-rust";

<Link href="/books">Books</Link>;
```

It writes an ordinary `<a>`. Plain `<a>` tags do the same thing, so `Link` is only needed for the options below.

## Options

| Prop | Type | Default | What it does |
|---|---|---|---|
| `href` | `string` | Required | Where to go. |
| `prefetch` | `boolean` | `true` | `false` stops the page from being fetched early. |
| `replace` | `boolean` | `false` | The Back button skips the current page. |
| `scroll` | `boolean` | `true` | `false` keeps the scroll position. |

Everything else, such as `className` and `aria-label`, goes to the `<a>`.

## Examples

```tsx
<Link href="/books?sort=price" scroll={false}>Cheapest first</Link>

<Link href="/sign-in" replace>Sign in</Link>

<Link href="https://react.dev" target="_blank" rel="noreferrer">React</Link>
```

## A link that looks like a button

Style the link. Don't put a button inside it, because a browser can't tell which one was pressed.

```tsx
<Link href="/books" className="button">Browse books</Link>
```

[LinkButton](https://ui.multivrs.space/docs/components/link-button) in swift-rust ui is ready to use.
