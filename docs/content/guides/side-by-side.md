A layout normally has one hole for one page. A folder that starts with `@` adds another hole, called a slot. Both are filled from the same address.

This suits an inbox with a message beside it, a dashboard with several panels, or a dialog that has its own link.

## Add a slot

This layout has a list on the left and a panel on the right.

```tree
app/
  inbox/
    layout.tsx # Has room for both
    page.tsx # The list, at `/inbox`
    hello/
      page.tsx # The list, at `/inbox/hello`
    @panel/
      default.tsx # The panel when nothing is open
      hello/
        page.tsx # The panel at `/inbox/hello`
```

The slot arrives as a prop with the folder's name, without the `@`.

```tsx app/inbox/layout.tsx
import type { ReactNode } from "react";

export default function InboxLayout({
  children,
  panel,
}: {
  children: ReactNode;
  panel: ReactNode;
}) {
  return (
    <div className="inbox">
      <section>{children}</section>
      <aside>{panel}</aside>
    </div>
  );
}
```

## Fill it

A slot has its own pages. They follow the same folders as the address.

```tsx app/inbox/@panel/hello/page.tsx
export default function HelloMessage() {
  return (
    <article>
      <h2>Hello</h2>
      <p>Thanks for writing.</p>
    </article>
  );
}
```

`default.tsx` is used when the slot has nothing for the current address.

```tsx app/inbox/@panel/default.tsx
export default function NothingOpen() {
  return <p>Choose a message to read it.</p>;
}
```

```browser /inbox
Choose a message to read it.
```

## What to remember

- The folder name, `@panel`, is never part of the address.
- The main side needs a page for every address too. In the example, `/inbox/hello` exists because `inbox/hello/page.tsx` does.
- Always write a `default.tsx`. Without it, the slot is empty on addresses it doesn't know.

## Do you need one?

Often not. If the panel doesn't need its own address, use a component. If only one side changes, an ordinary [nested layout](/docs/getting-started/layouts-and-pages) is simpler.
