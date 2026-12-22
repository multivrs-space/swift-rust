`action.ts` runs when a form is posted to the page beside it. The page is then made again, and reads the result with [`useActionData`](/docs/api-reference/hooks).

```ts app/join/action.ts
import type { ActionContext } from "swift-rust/router";
import { addMember } from "@/lib/members";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { error: "Tell us your name." };
  await addMember(name);
  return { welcome: name };
}
```

```tsx app/join/page.tsx
"use bun";

import { useActionData } from "swift-rust/router";
import type action from "./action";

export default function JoinPage() {
  const result = useActionData<typeof action>();
  return (
    <form method="post">
      <input name="name" aria-label="Name" />
      <button type="submit">Join</button>
      <p>{result?.error ?? (result?.welcome && `Welcome, ${result.welcome}`)}</p>
    </form>
  );
}
```

The page needs `"use bun"`.

## What it receives

Everything in [the request](/docs/api-reference/request), and two functions for reading what was sent:

| Function | Use it for |
|---|---|
| `await ctx.formData()` | Forms, including files. |
| `await ctx.json()` | JSON sent by a script. |

## What it can do

- **Return a value.** The page gets it from `useActionData`, which is `undefined` when no form was sent.
- **Call `redirect(url, 303)`** to go to another page afterwards.
- **Set a cookie** with `ctx.cookies.set()`. See [Cookies and headers](/docs/guides/cookies-and-headers).
- **Return a `Response`** to answer with exactly that, in place of the page.

It runs for `POST`, `PUT`, `PATCH` and `DELETE`. Check `ctx.method` if it matters. HTML forms only send `POST`.

[Save what people send](/docs/guides/forms) has complete examples.
