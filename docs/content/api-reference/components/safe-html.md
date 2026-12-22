React shows HTML in a string as plain text, tags and all. `SafeHtml` shows it as HTML. Use it for HTML that your own tools made, such as an article turned from Markdown.

```tsx app/article/page.tsx
import { createTrustedHtml, SafeHtml } from "swift-rust";
import { getArticle } from "@/lib/articles";

export default async function ArticlePage() {
  const article = await getArticle();
  return <SafeHtml as="article" content={createTrustedHtml(article.html)} />;
}
```

> [!WARNING]
> `createTrustedHtml` doesn't check or clean anything. It is your promise that the HTML is safe. Never use it on something a visitor wrote. For that, show plain text, or clean it first with a maintained library such as [DOMPurify](https://github.com/cure53/DOMPurify).

## Options

| Prop | Type | What it does |
|---|---|---|
| `content` | the result of `createTrustedHtml`, or text | What to show. Required. |
| `as` | a tag name | The tag around it. `div` by default. |
| `fallback` | content | Shown when plain text was given in place of marked HTML. |
| `onBlocked` | function | Called with the reason when that happens. |

Everything else, such as `className`, goes to the tag.

## What it protects you from

It stops one kind of mistake. If you pass ordinary text, `SafeHtml` shows it as text, with every `<` visible, and writes a warning in the console. You have to mark HTML on purpose.

It isn't a security boundary. The mark can be copied by anyone who can run code in your app. `sanitizeHtml`, which the package also exports, removes common dangerous tags with simple patterns, and can be got around.
