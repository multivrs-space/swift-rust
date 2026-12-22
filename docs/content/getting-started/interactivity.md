A page sends HTML and nothing else. That is all you need for text, links and forms. To react while someone clicks, types or drags, a component has to run in the browser too.

## Mark the component

Start its file with `"use client"`. You can then use state, effects and event handlers.

```tsx components/like-button.tsx
"use client";

import { useState } from "react";

export function LikeButton({ likes }: { likes: number }) {
  const [liked, setLiked] = useState(false);
  return (
    <button type="button" aria-pressed={liked} onClick={() => setLiked(!liked)}>
      {liked ? "Liked" : "Like"} · {likes + (liked ? 1 : 0)}
    </button>
  );
}
```

Use it from any page, like every other component. The page itself needs no change.

```tsx app/page.tsx
import { LikeButton } from "@/components/like-button";

export default function HomePage() {
  return (
    <article>
      <h1>The Sea Wall</h1>
      <LikeButton likes={12} />
    </article>
  );
}
```

## What happens

1. The server draws the whole page, including the button, and sends it as HTML. People see it at once.
2. The browser downloads the JavaScript for `LikeButton`, and only that.
3. React attaches to the button that is already there. From now on, clicking works.

## Keep them small

Put `"use client"` on the button, not on the page around it. Everything a client component imports is sent to the browser as well, so a small one keeps the page light.

| Needs `"use client"` | Doesn't |
|---|---|
| `useState`, `useEffect`, `useRef` | Showing data |
| `onClick`, `onChange` | Links, and forms with `action.ts` |
| `window`, `localStorage` | Reading a database or a secret key |

## Put server content inside

A client component can wrap things that stay on the server. Pass them as `children`.

```tsx components/panel.tsx
"use client";

import { type ReactNode, useState } from "react";

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {title}
      </button>
      {open && children}
    </section>
  );
}
```

```tsx app/help/page.tsx
import { Panel } from "@/components/panel";
import { getOpeningHours } from "@/lib/shop";

export default async function HelpPage() {
  const hours = await getOpeningHours();
  return (
    <Panel title="When are you open?">
      <p>{hours}</p>
    </Panel>
  );
}
```

## What you can pass

Values going from a page to a client component travel as text inside the HTML. Send strings, numbers, true and false, lists, plain objects and dates. You can't send ordinary functions. To call the server from the browser, use a [server action](/docs/guides/server-actions).

## Common mistakes

- **"window is not defined".** Client components are drawn on the server first, where there is no window. Use it inside `useEffect` or an event handler.
- **The page flickers or warns about a mismatch.** The server and browser drew different things, often a random number or the time. Set it in `useEffect`.
- **A secret appears in the browser.** Never import a file that uses secret keys from a client component.
