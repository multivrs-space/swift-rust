These functions stop what is running and decide what the visitor gets. Import them from `swift-rust/router`.

```ts app/orders/loader.ts
import { type LoaderContext, notFound, redirect } from "swift-rust/router";
import { findOrder } from "@/lib/orders";

export default async function loader(ctx: LoaderContext) {
  if (!ctx.cookies.get("session")) redirect("/sign-in");
  const order = await findOrder(String(ctx.searchParams.id));
  if (!order) notFound();
  return order;
}
```

Use them in pages with `"use bun"`, and in `loader.ts`, `action.ts`, `guard.ts` and `proxy.ts`. In a `route.ts`, return a `Response` instead.

> [!WARNING]
> They work by throwing. Don't call them inside `try`, or your `catch` will catch them.

## redirect

```ts
redirect("/sign-in");
redirect("/orders/7", 303);
```

| Status | When to use it |
|---|---|
| 307 | The page is elsewhere for now. This is the default. |
| 303 | After a form was saved. |
| 308 | The page has moved for good. |

## permanentRedirect

```ts
permanentRedirect("/books");
```

The same as `redirect` with status 308. Browsers remember it, so be sure.

## notFound

```ts
notFound();
```

Shows your [`not-found.tsx`](/docs/routing/not-found) with status 404.

## unauthorized

```ts
unauthorized();
```

Status 401, and a line of plain text. You don't know who the visitor is.

## forbidden

```ts
forbidden();
```

Status 403, and a line of plain text. You know who they are, and they may not see this.

## Types

| Type | Use it for |
|---|---|
| `PageProps`, `LayoutProps` | The props of a page and a layout. |
| `LoaderContext` | The argument of `loader.ts`. |
| `ActionContext` | The argument of `action.ts`. |
| `GuardContext` | The argument of `guard.ts`. |
| `RouteRequest` | The argument of `proxy.ts` and `state.ts`. |
| `RouteHandler` | A function in `route.ts`. |

Most of them accept the shape of `params`, such as `LoaderContext<{ slug: string }>`.
