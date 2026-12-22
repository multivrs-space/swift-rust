Signing in means three things: checking who someone is, remembering it in a cookie, and checking that cookie on private pages. You can write it yourself, or use a service that does the first two.

## Which way to choose

| | Your own sessions | Multivrs Auth |
|---|---|---|
| **You write** | Sign-in form, password checks, sessions | Almost nothing |
| **Good for** | Learning, small internal tools, full control | Apps that real people will use |
| **Includes** | What you build | Sign-up, sign-in, sign-out and hosted pages |

## With Multivrs Auth

`@multivrs/swift-rust` adds the whole flow. The quickest way to see it is the finished example:

```bash
bunx degit multivrs-space/multivrs/examples/swift-rust/auth my-app
cd my-app
bun install
cp .env.example .env.local
```

Its README explains where to find the values for `.env.local`.

## With your own sessions

You need a place for people and their sessions, which can be any [database](/docs/guides/database). The four functions below are all the rest of the app will use.

Bun can hash passwords by itself. Never store a password as it was typed.

```ts lib/auth.ts
import { Database } from "bun:sqlite";

export interface User {
  id: number;
  email: string;
}

const db = new Database("app.sqlite", { create: true });
db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, hash TEXT)");
db.run("CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user INTEGER, expires INTEGER)");

const WEEK = 7 * 24 * 60 * 60 * 1000;

export async function createUser(email: string, password: string) {
  const hash = await Bun.password.hash(password);
  db.run("INSERT INTO users (email, hash) VALUES (?, ?)", [email, hash]);
}

export async function checkPassword(email: string, password: string) {
  const user = db
    .query<User & { hash: string }, [string]>("SELECT * FROM users WHERE email = ?")
    .get(email);
  if (!user || !(await Bun.password.verify(password, user.hash))) return null;
  return user;
}

export function createSession(user: User) {
  const id = crypto.randomUUID();
  db.run("INSERT INTO sessions VALUES (?, ?, ?)", [id, user.id, Date.now() + WEEK]);
  return id;
}

export function userFor(session: string | undefined) {
  if (!session) return null;
  return db
    .query<User, [string, number]>(
      `SELECT users.id, users.email FROM sessions
       JOIN users ON users.id = sessions.user
       WHERE sessions.id = ? AND sessions.expires > ?`,
    )
    .get(session, Date.now());
}

declare module "swift-rust/router" {
  interface RouteLocalsMap {
    user: User;
  }
}
```

The last lines tell TypeScript that a guard can leave a `user` for the loader. You will do that below.

Make a first account, so that you have something to sign in with.

```ts add-user.ts
import { createUser } from "./lib/auth";

const [email, password] = Bun.argv.slice(2);
if (!email || !password) throw new Error("Give an email and a password");
await createUser(email, password);
```

```bash
bun add-user.ts ada@example.com "a long test password"
```

A sign-up page calls the same `createUser` from an [`action.ts`](/docs/guides/forms).

## The sign-in form

The form posts to an API route instead of an `action.ts`, because an API route is [the one place that can set a cookie](/docs/guides/cookies-and-headers).

```tsx app/sign-in/page.tsx
"use bun";

export default function SignInPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <form method="post" action="/api/sign-in">
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {searchParams.error && <p role="alert">That email and password don't match.</p>}
      <button type="submit">Sign in</button>
    </form>
  );
}
```

```ts app/api/sign-in/route.ts
import type { RouteHandler } from "swift-rust/router";
import { checkPassword, createSession } from "@/lib/auth";

const goTo = (location: string, cookie?: string) =>
  new Response(null, {
    status: 303,
    headers: cookie ? { location, "set-cookie": cookie } : { location },
  });

export const POST: RouteHandler = async ({ body }) => {
  const form = new URLSearchParams(typeof body === "string" ? body : "");
  const user = await checkPassword(form.get("email") ?? "", form.get("password") ?? "");
  if (!user) return goTo("/sign-in?error=1");

  const session = createSession(user);
  return goTo(
    "/account",
    `session=${session}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`,
  );
};
```

Each word in the cookie does a job. `HttpOnly` hides it from JavaScript, `Secure` keeps it off unencrypted connections, and `SameSite=Lax` stops other sites from sending forms in your visitor's name.

> [!NOTE]
> The error doesn't say whether the email or the password was wrong. Saying which would tell a stranger who has an account.

## Keep a page private

A `guard.ts` runs before the page is made. If nobody is signed in, send them to sign in.

```ts app/account/guard.ts
import { type GuardContext, redirect } from "swift-rust/router";
import { userFor } from "@/lib/auth";

export default function guard(ctx: GuardContext) {
  const user = userFor(ctx.cookies.get("session"));
  if (!user) redirect("/sign-in");
  ctx.locals.set("user", user);
}
```

It must be switched on in the page. The loader can then use the person the guard found.

```tsx app/account/page.tsx
"use bun";
"use guard";

import { useLoaderData } from "swift-rust/router";
import type loader from "./loader";

export default function AccountPage() {
  const user = useLoaderData<typeof loader>();
  return <h1>Hello, {user.email}</h1>;
}
```

```ts app/account/loader.ts
import type { LoaderContext } from "swift-rust/router";
import type { User } from "@/lib/auth";

export default function loader(ctx: LoaderContext) {
  return ctx.locals.get("user") as User;
}
```

[Keep pages private](/docs/guides/protect-pages) shows how to cover a whole folder, and how to check for roles.

## Sign out

Set the same cookie again with an age of zero.

```ts app/api/sign-out/route.ts
export const POST = () =>
  new Response(null, {
    status: 303,
    headers: { location: "/", "set-cookie": "session=; Path=/; Max-Age=0" },
  });
```

Use a form with a button for signing out, not a link. Links are fetched early, before anyone clicks them.

## Check everywhere

> [!WARNING]
> A guard protects a page, and nothing else. API routes and server actions have their own addresses, so each one that needs a signed-in person must check the session itself.

```ts app/api/orders/route.ts
import type { RouteHandler } from "swift-rust/router";
import { userFor } from "@/lib/auth";
import { ordersOf } from "@/lib/orders";

export const GET: RouteHandler = async ({ request }) => {
  const cookies = new Bun.CookieMap(request.headers.get("cookie") ?? "");
  const user = userFor(cookies.get("session") ?? undefined);
  if (!user) return Response.json({ error: "Sign in first" }, { status: 401 });
  return Response.json(await ordersOf(user.id));
};
```
