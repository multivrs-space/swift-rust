`proxy.ts` runs before pages, for the addresses you list. Use it for one simple rule that covers many pages.

```ts app/proxy.ts
import { permanentRedirect, type RouteRequest } from "swift-rust/router";

export default function proxy(ctx: RouteRequest) {
  permanentRedirect(ctx.url.pathname.replace("/shop", "/books"));
}

export const matcher = ["/shop", "/shop/**"];
```

## matcher

A list of addresses. Without it, the proxy runs for every page.

| Pattern | Matches |
|---|---|
| `/shop` | Only `/shop` |
| `/shop/*` | `/shop/new`, but not `/shop/new/sale` |
| `/shop/**` | Everything below `/shop/` |

To cover a folder and everything in it, list both `/shop` and `/shop/**`.

## What it can do

It receives [the request](/docs/api-reference/request). It can call `redirect`, `permanentRedirect`, `notFound`, `unauthorized` and `forbidden`, or leave something for later steps in `ctx.locals`. Return nothing to continue.

## Show another page at the same address

`rewrite()` answers with a different page, while the address in the browser stays as it was.

```ts app/proxy.ts
import { rewrite, type RouteRequest } from "swift-rust/router";

export default function proxy(ctx: RouteRequest) {
  if (ctx.cookies.get("beta") === "yes") rewrite("/new-home");
}

export const matcher = ["/"];
```

The new page's own proxies run too, but each proxy runs once per visit, so two rules can't chase each other. It only works for pages in your app. The page at the first address needs `"use bun"`, so that the proxy runs.

## Limits

> [!WARNING]
> In the finished build, a proxy only runs for pages made on request. A page that is a file is sent without asking it. Never use a proxy as your only protection.

- It doesn't run for `route.ts` files.
- The address has to have a page. To redirect old addresses, keep a page there that has `"use bun"`.
- `middleware.ts`, the older name, still works and shows a warning.
