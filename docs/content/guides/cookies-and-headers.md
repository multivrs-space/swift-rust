A cookie is a small note your site leaves in someone's browser. The browser sends it back with every request, which is how you recognise people.

## Read a cookie

`loader.ts`, `action.ts`, `guard.ts` and `proxy.ts` all receive the request as `ctx`.

```ts app/loader.ts
import type { LoaderContext } from "swift-rust/router";

export default function loader(ctx: LoaderContext) {
  return {
    theme: ctx.cookies.get("theme") ?? "light",
    language: ctx.headers.get("accept-language"),
  };
}
```

The page needs `"use bun"`. A page made during the build has no visitor, so it has no cookies either.

## Set a cookie

Do it in `action.ts`, when someone sends a form.

```ts app/settings/action.ts
import type { ActionContext } from "swift-rust/router";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const theme = form.get("theme") === "dark" ? "dark" : "light";
  ctx.cookies.set("theme", theme, { maxAge: 31536000, sameSite: "Lax" });
  return { theme };
}
```

```tsx app/settings/page.tsx
<form method="post">
  <button type="submit" name="theme" value="dark">Dark</button>
  <button type="submit" name="theme" value="light">Light</button>
</form>
```

`ctx.cookies.delete("theme")` removes it. Both also work in `guard.ts`, `proxy.ts` and `loader.ts`.

## Set one from a route

A `route.ts` answers with a `Response`, so the cookie is one of its headers. This one takes the form of any page, and sends people back to where they were.

```ts app/api/theme/route.ts
import type { RouteHandler } from "swift-rust/router";

export const POST: RouteHandler = async ({ request }) => {
  const form = await request.formData();
  const theme = form.get("theme") === "dark" ? "dark" : "light";
  return new Response(null, {
    status: 303,
    headers: {
      location: request.headers.get("referer") ?? "/",
      "set-cookie": `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`,
    },
  });
};
```

## Set several

Headers can repeat. Build them with `append`:

```ts
const headers = new Headers({ location: "/" });
headers.append("set-cookie", "theme=dark; Path=/");
headers.append("set-cookie", "tour=done; Path=/");
return new Response(null, { status: 303, headers });
```

## What each part of a cookie does

| Part | What it does | Use it |
|---|---|---|
| `Path=/` | Sends the cookie to every page. | Nearly always |
| `Max-Age=3600` | Keeps it for that many seconds. Without it, it goes when the browser closes. | When it should last |
| `HttpOnly` | JavaScript in the page can't read it. | For anything secret |
| `Secure` | Only sent over HTTPS, and on localhost. | For anything secret |
| `SameSite=Lax` | Other websites can't send it along with a form. | Nearly always |

## Read a cookie in a route

Routes get the standard `Request`. Bun can take the header apart:

```ts app/api/me/route.ts
import type { RouteHandler } from "swift-rust/router";

export const GET: RouteHandler = ({ request }) => {
  const cookies = new Bun.CookieMap(request.headers.get("cookie") ?? "");
  return Response.json({ theme: cookies.get("theme") ?? "light" });
};
```

## Set other headers

Add them to any `Response` you return from a route. For pages, use `config.ts`. It covers its folder and everything inside it, so one at the top of `app` covers every page.

```ts app/config.ts
export const config = {
  headers: { "x-frame-options": "DENY" },
};
```
