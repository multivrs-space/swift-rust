A plain folder name becomes part of the address. These signs change that.

| Folder | Matches | The page gets |
|---|---|---|
| `about` | `/about` | |
| `[id]` | `/anything`, one part | `params.id`, as text |
| `[...path]` | `/a`, `/a/b`, any number of parts | `params.path`, as a list |
| `[[...path]]` | The same, and also `/` | A list, or nothing |
| `(shop)` | Nothing. It is left out of the address. | |
| `_drafts` | Nothing. Everything in it is ignored. | |
| `@panel` | Nothing. It fills a [slot](/docs/guides/side-by-side) in the layout. | |
| `%5Fhello` | `/_hello` | |

## One part: `[id]`

```tsx app/users/[id]/page.tsx
export default function UserPage({ params }: { params: { id: string } }) {
  return <h1>User {params.id}</h1>;
}
```

`/users/7` gives you `"7"`. It is text, so write `Number(params.id)` to count with it.

## Many parts: `[...path]`

```tsx app/docs/[...path]/page.tsx
export default function DocPage({ params }: { params: { path: string[] } }) {
  return <h1>{params.path.join(" / ")}</h1>;
}
```

`/docs/guides/forms` gives you `["guides", "forms"]`. `/docs` alone isn't matched. For that, use `[[...path]]`.

## A group: `(shop)`

Groups let pages share a layout without sharing an address. `app/(shop)/books/page.tsx` answers at `/books`.

Two groups can't both have a page for the same address.

## Ignored: `_drafts`

Use an underscore for files that you want close to a page but never want to publish by accident. You don't need it for ordinary components, since only `page.tsx` and `route.ts` make an address.

## Which one wins

If several match, the most exact is used, in this order:

1. A plain name, `new`
2. One part, `[id]`
3. Many parts, `[...path]`
4. Many or none, `[[...path]]`
