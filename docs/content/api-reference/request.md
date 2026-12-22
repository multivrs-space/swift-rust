`loader.ts`, `action.ts`, `guard.ts`, `proxy.ts`, `seo.tsx` and `state.ts` are all given the same object. These docs call it `ctx`.

| Field | What it is |
|---|---|
| `url` | The full address, as a standard `URL`. |
| `method` | `"GET"`, `"POST"` and so on. |
| `headers` | The request's headers. |
| `cookies` | The visitor's cookies. |
| `params` | The parts of the address in square brackets. |
| `searchParams` | The part after `?`, as an object. |
| `locals` | A place to leave things for later steps. |
| `request` | The standard `Request` behind it all. |
| `runtime` | Where it is running, normally `"bun"`. |

## url

```ts
ctx.url.pathname; // "/books"
ctx.url.origin; // "https://tidebooks.com"
```

## cookies

```ts
ctx.cookies.get("theme"); // "dark", or undefined
ctx.cookies.getAll();
```

```ts
ctx.cookies.set("theme", "dark", { maxAge: 3600 });
ctx.cookies.delete("theme");
```

The cookie is sent to every page, unless you set `path`. The other options are `maxAge`, `expires`, `domain`, `httpOnly`, `secure` and `sameSite`. [Cookies and headers](/docs/guides/cookies-and-headers) explains them.

## headers

```ts
ctx.headers.get("accept-language"); // "fr-FR,fr;q=0.9"
```

Names can be written in any case.

## params and searchParams

```ts
ctx.params.slug; // "slack-water"
ctx.searchParams.q; // "sea"
```

Values are text unless a [`schema.ts`](/docs/routing/more-files) converts them. A visitor can write anything in the address, so check before you rely on it.

## locals

Lasts for one request. A guard can leave something for the loader:

```ts app/account/guard.ts
import type { GuardContext } from "swift-rust/router";
import { userFor } from "@/lib/auth";

export default async function guard(ctx: GuardContext) {
  ctx.locals.set("user", await userFor(ctx.cookies.get("session")));
}
```

```ts app/account/loader.ts
import type { LoaderContext } from "swift-rust/router";
import type { User } from "@/lib/auth";

export default function loader(ctx: LoaderContext) {
  const user = ctx.locals.get("user") as User;
  return { name: user.name };
}
```

TypeScript needs to know the name and type of what you leave there. Say so once, in any file:

```ts lib/auth.ts
export interface User {
  id: number;
  name: string;
  role: "admin" | "member";
}

declare module "swift-rust/router" {
  interface RouteLocalsMap {
    user: User;
  }
}
```

## Only in a loader

`await ctx.parent()` is what the loader one folder up returned. See [Several loaders](/docs/routing/loader#several-loaders).

## Only in an action

| Function | What it reads |
|---|---|
| `await ctx.formData()` | A form |
| `await ctx.json()` | JSON |

What was sent can be read only once, so call one of them, one time.

## Only in seo.tsx

`ctx.data` is what the loader returned.

## In route.ts

Routes get a different object, with `body`, `params`, `searchParams` and `request`. See [route.ts](/docs/routing/route).
