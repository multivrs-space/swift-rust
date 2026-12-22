Showing your app in several languages takes two parts: knowing which language each visitor wants, and having the words. Swift Rust does the first. The words are ordinary files.

## Decide how to choose

Put `i18n.ts` at the top of `app`. It runs before your loaders, and leaves the answer in `ctx.locals`.

```ts app/i18n.ts
export const i18n = {
  locales: ["en", "fr", "de"],
  defaultLocale: "en",
  strategy: "header",
};
```

| Strategy | Where the language comes from |
|---|---|
| `"header"` | The language set in the visitor's browser. |
| `"cookie"` | A cookie called `locale`, so that people can choose. |

To use both, or something else, write a function instead. This one respects a choice, then falls back to the browser:

```ts app/i18n.ts
import type { RouteRequest } from "swift-rust/router";

const locales = ["en", "fr", "de"];

export const i18n = {
  locales,
  defaultLocale: "en",
  resolve(ctx: RouteRequest) {
    const browser = ctx.headers.get("accept-language")?.slice(0, 2);
    return [ctx.cookies.get("locale"), browser].find((code) => code && locales.includes(code));
  },
};
```

## Write the words

One file for each language, all with the same names. `typeof en` makes your editor complain if a translation is missing.

```ts lib/words.ts
const en = {
  welcome: "Welcome",
  books: (count: number) => (count === 1 ? "1 book" : `${count} books`),
};

const fr: typeof en = {
  welcome: "Bienvenue",
  books: (count) => (count <= 1 ? `${count} livre` : `${count} livres`),
};

const WORDS: Record<string, typeof en> = { en, fr };

export const wordsFor = (locale: string) => WORDS[locale] ?? en;
```

Counting is written as a function because languages do it differently. In French, zero is singular.

## Use them

The loader reads the language, and the page picks the words. The last lines of the loader tell TypeScript what `locale` is.

```ts app/loader.ts
import type { LoaderContext } from "swift-rust/router";

export default function loader(ctx: LoaderContext) {
  return { locale: ctx.locals.get("locale") ?? "en" };
}

declare module "swift-rust/router" {
  interface RouteLocalsMap {
    locale: string;
  }
}
```

```tsx app/page.tsx
"use bun";

import { useLoaderData } from "swift-rust/router";
import { wordsFor } from "@/lib/words";
import type loader from "./loader";

export default function HomePage() {
  const { locale } = useLoaderData<typeof loader>();
  const words = wordsFor(locale);
  return (
    <main lang={locale}>
      <h1>{words.welcome}</h1>
      <p>{words.books(12)}</p>
    </main>
  );
}
```

```browser /
### Bienvenue
12 livres
```

## Let people choose

Save the choice in a cookie called `locale`. [Read and set cookies](/docs/guides/cookies-and-headers) has a form and a route that do this for a theme. Change the name and values, and you are done.

## Dates, numbers and money

Browsers and Bun already know how every language writes these.

```ts
new Intl.NumberFormat("de", { style: "currency", currency: "EUR" }).format(1234.5);
// "1.234,50 €"

new Intl.DateTimeFormat("fr", { dateStyle: "long" }).format(new Date("2026-03-02"));
// "2 mars 2026"
```

## A different address for each language

If you want `/fr/books` and `/en/books`, use a [dynamic folder](/docs/getting-started/dynamic-pages) at the top instead: `app/[locale]/books/page.tsx`. You then read `params.locale`, search engines can list every version, and the pages can be made during the build.
