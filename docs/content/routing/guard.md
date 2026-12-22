`guard.ts` runs before the loader and the page, for its own folder and everything inside it.

```ts app/admin/guard.ts
import { type GuardContext, redirect } from "swift-rust/router";
import { userFor } from "@/lib/auth";

export default async function guard(ctx: GuardContext) {
  const user = await userFor(ctx.cookies.get("session"));
  if (!user) redirect("/sign-in");
  ctx.locals.set("user", user);
}
```

## Switching it on

A guard only runs if one of these is true:

| Where | What to write |
|---|---|
| The page, or a layout around it | `"use guard"` on the first lines |
| `swift-rust.config.json` | `"autoApplyGuard": true`, for the whole project |

The page also needs `"use bun"`, on itself or on a layout around it.

## What it can do

| | |
|---|---|
| Return nothing | Let the visitor in. |
| `redirect(url)` | Send them elsewhere. |
| `unauthorized()` | Status 401 |
| `forbidden()` | Status 403 |
| `notFound()` | The 404 page |
| `ctx.locals.set(name, value)` | Leave something for the loader. [Give it a type](/docs/api-reference/request#locals). |

## Limits

It protects pages. It doesn't protect `route.ts` files or server actions, which must check for themselves.

[Keep pages private](/docs/guides/protect-pages) explains how to use it well.
