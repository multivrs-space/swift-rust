Three small files control what happens between a click and the next page. All of them are optional, and go at the top of `app`.

## Get pages early

By default, a page is fetched when someone points at its link. `prefetch.ts` changes when that happens.

```ts app/prefetch.ts
export const strategy = "viewport";
export const margin = "300px";
```

| Strategy | When pages are fetched | Good for |
|---|---|---|
| `"hover"` | When someone points at a link. The default. | Most sites |
| `"viewport"` | When a link comes on screen, or within `margin` of it. | Phones, and pages that are quick to make |
| `"none"` | Only on a click. | Pages that are expensive to make |

One link can opt out with `<Link prefetch={false}>`.

## Show that something is happening

`pending.tsx` appears while the next page is on its way, but only if it takes longer than about a tenth of a second. Quick pages never flash it.

```tsx app/pending.tsx
export default function Pending() {
  return <div className="loading-bar" role="status" aria-label="Loading" />;
}
```

```css app/globals.css
.loading-bar {
  position: fixed;
  inset: 0 0 auto;
  height: 3px;
  background: #c2410c;
  transform-origin: left;
  animation: grow 2s ease-out forwards;
}

@keyframes grow {
  from { transform: scaleX(0); }
  to { transform: scaleX(0.9); }
}
```

## Animate the change

`transition.tsx` fades or slides from one page to the next.

```tsx app/transition.tsx
export const type = "fade";
export const duration = 200;
```

`type` is `"fade"`, `"slide"` or `"none"`, and `duration` is in milliseconds. Keep it under about 250. A transition should connect two pages, not make people wait.

People who ask their device for less motion get no animation, and neither do browsers that can't do it.

## Keep something in place

Give the same element a name on both pages, and the browser moves it from one position to the other. Here a small cover in a list becomes the large one on the book's page.

```tsx app/books/page.tsx
<img src={book.cover} alt="" style={{ viewTransitionName: `cover-${book.id}` }} />
```

```tsx app/books/[slug]/page.tsx
<img src={book.cover} alt="" style={{ viewTransitionName: `cover-${book.id}` }} />
```

Each name can be used only once on a page.
