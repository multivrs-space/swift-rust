`app/not-found.tsx` is shown for any address that matches nothing, and whenever your code calls [`notFound()`](/docs/api-reference/router). It is sent with status 404.

```tsx app/not-found.tsx
export default function NotFound() {
  return (
    <main>
      <h1>We can't find that page</h1>
      <a href="/">Go to the home page</a>
    </main>
  );
}
```

It is placed inside your root layout, so the menu and footer are still there. It receives no props.

## Good to know

- A deeper folder can have its own. When a page in that folder calls `notFound()`, the nearest one is shown, inside that folder's layouts.
- An address that matches no page at all always gets the one at the top of `app`. It is made during the build, so it can't show anything that depends on the visitor.
- Addresses that start with `/api` get a short JSON answer instead: `{"error":"Not found"}`.
