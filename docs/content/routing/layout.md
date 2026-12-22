A layout wraps every page in its folder, and in the folders inside it.

```tsx app/account/layout.tsx
import type { ReactNode } from "react";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <nav>Your account</nav>
      {children}
    </div>
  );
}
```

## What it receives

| Prop | What it is |
|---|---|
| `children` | The page, or the next layout in. |
| `params` | The parts of the address in square brackets. |
| A slot's name | The content of an [`@slot`](/docs/guides/side-by-side) folder. |

A layout can export `metadata`, which applies to every page inside it unless the page sets its own.

## The root layout

`app/layout.tsx` is required, and writes the `<html>` and `<body>` tags.

```tsx app/layout.tsx
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

Set `lang` to the language of your site. Screen readers use it to choose a voice.

## What stays when people move

Layouts that both pages share are kept. Open menus stay open, and typed text stays where it is. Only the part that differs is replaced.

## template.tsx

A template looks the same as a layout, and starts fresh for every page. It goes inside the layout of the same folder.

```tsx app/quiz/template.tsx
import type { ReactNode } from "react";

export default function QuizTemplate({ children }: { children: ReactNode }) {
  return <section className="fade-in">{children}</section>;
}
```

Use one when something should happen again on each page, such as an entrance animation or a form that must be empty.

## shell.tsx

If you prefer, write the document in `app/shell.tsx`. Your root layout then returns only its content, without `<html>`.

```tsx app/shell.tsx
import type { ReactNode } from "react";

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head />
      <body>{children}</body>
    </html>
  );
}
```

Most apps don't need it.
