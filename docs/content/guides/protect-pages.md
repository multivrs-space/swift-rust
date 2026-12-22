A `guard.ts` runs before a page's loader and before the page itself. If it stops the visit, none of that code runs, so nothing private can slip out.

## Write a guard

Return nothing to let someone in. Call one of these to stop them:

| Call | What the visitor gets |
|---|---|
| `redirect("/sign-in")` | They are sent to another page. |
| `forbidden()` | Status 403. You know who they are, and they may not see this. |
| `unauthorized()` | Status 401. You don't know who they are. |
| `notFound()` | Your 404 page. Use it to avoid saying that the page exists. |

```ts app/admin/guard.ts
import { forbidden, type GuardContext, redirect } from "swift-rust/router";
import { userFor } from "@/lib/auth";

export default async function guard(ctx: GuardContext) {
  const user = await userFor(ctx.cookies.get("session"));
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(ctx.url.pathname)}`);
  if (user.role !== "admin") forbidden();
  ctx.locals.set("user", user);
}
```

## Switch it on

A guard does nothing until you ask for it. Add `"use guard"` to the page.

```tsx app/admin/page.tsx
"use bun";
"use guard";

export default function AdminPage() {
  return <h1>Admin</h1>;
}
```

> [!WARNING]
> Both lines are needed. Without `"use bun"`, the page is made once during the build and served as a file, and there is no moment at which to check anyone.

## Protect a whole folder

A guard applies to its own folder and everything below it. Put `"use bun"` and `"use guard"` in the folder's layout, and every page inside is covered, including ones you add later.

```tree
app/
  admin/
    guard.ts # Runs for all three pages
    layout.tsx # Starts with `"use bun"` and `"use guard"`
    page.tsx
    orders/
      page.tsx
    people/
      page.tsx
```

If there is a second guard further down, both run, starting with the outer one.

## Switch on every guard

If forgetting `"use guard"` worries you, turn guards on for the whole project. Any page with a `guard.ts` in its folder or above is then checked.

```json swift-rust.config.json
{
  "autoApplyGuard": true
}
```

## Hand the person on

Whatever you put in `ctx.locals` is there for the loader, so you only look the person up once.

TypeScript needs to know the name and type of what you leave there. Say so once, in any file, such as the one that defines `User`:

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

```ts app/admin/loader.ts
import type { LoaderContext } from "swift-rust/router";
import type { User } from "@/lib/auth";

export default function loader(ctx: LoaderContext) {
  const user = ctx.locals.get("user") as User;
  return { name: user.name };
}
```

## Check that it works

Guards are worth testing in the finished build, not only in development. A visitor without a cookie should be sent away:

```bash
bun run build
cd dist && PORT=8080 bun server.mjs

# In another terminal
curl -i localhost:8080/admin
```

Look for `307` and a `location` of `/sign-in`. If you see `200`, a line is missing from the page or layout.
