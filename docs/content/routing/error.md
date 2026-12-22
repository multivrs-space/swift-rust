`error.tsx` takes the place of a page that breaks. The layouts around it stay, so people can still use the menu.

```tsx app/orders/error.tsx
"use client";

export default function OrdersError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main>
      <h1>We can't show your orders right now</h1>
      <p>Nothing is lost. Reference: {error.digest}</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
```

It covers the pages in its folder and in the folders inside it. The nearest one is used.

## What it receives

| Prop | What it is |
|---|---|
| `error.message` | What went wrong. In the finished build, an error from the server always says "This page could not be shown", so nothing private leaks. |
| `error.digest` | A number for an error from the server. Your server's log has the same number beside the real error. |
| `reset` | Tries again: draws the page once more, or loads it again if it broke on the server. |

Start the file with `"use client"`. Without it the page is still shown, but `reset` does nothing, and errors in the browser aren't caught.

## Which errors it catches

- Errors in the page, its loader, and components on the server. The status is 500.
- Errors while a client component draws itself in the browser.

It doesn't catch errors in event handlers such as `onClick`. Use `try` there. It also doesn't catch errors in the `layout.tsx` beside it. Those go to the `error.tsx` one folder up.

## global-error.tsx

The last resort, for when the root layout itself breaks on the server, or no `error.tsx` is near. It replaces the whole page, so it writes its own `<html>`.

```tsx app/global-error.tsx
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body>
        <h1>Something went wrong</h1>
        <p>Try again in a minute. Reference: {error.digest}</p>
      </body>
    </html>
  );
}
```

It is only used in the finished build. In development you see the details of the error instead. Without this file, people get a plain page with the same message.

## Good to know

- A page that is made during the build and breaks there stops the build. Nobody ever sees it.
- [When something goes wrong](/docs/guides/error-handling) shows how to handle the failures you expect.
