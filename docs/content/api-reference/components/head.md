Adds tags to the page's `<head>` from inside a component. For titles, descriptions and shared links, use [`metadata`](/docs/guides/metadata) instead.

```tsx app/page.tsx
import { Head, Meta } from "swift-rust";

export default function HomePage() {
  return (
    <>
      <Head>
        <Meta name="format-detection" content="telephone=no" />
        <link rel="preconnect" href="https://images.example.com" />
      </Head>
      <h1>Home</h1>
    </>
  );
}
```

## The parts

| Component | What it writes |
|---|---|
| `Head` | Nothing itself. It marks what belongs in the head. |
| `Title` | `<title>` |
| `Meta` | `<meta>`, with `name` or `property`, and `content`. |
| `Style` | `<style>`, with CSS as text. |

You can also use ordinary `<link>` and `<meta>` tags. React moves them to the head by itself.

## A little CSS that must come first

```tsx
<Style>{`
  .banner { min-height: 3rem; }
`}</Style>
```

> [!WARNING]
> Don't build this from anything a visitor typed.
