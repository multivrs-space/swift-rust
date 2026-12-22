A server action is a function that runs on your server, but that a component in the browser can call. You don't write an address, a request, or a response.

## When to use one

| You want | Use |
|---|---|
| A form that works without JavaScript | [`action.ts`](/docs/guides/forms) |
| To change something without leaving the page | A server action |
| To let other apps in | An [API route](/docs/guides/api-routes) |

## Write one

Start the file with `"use server"`. Every function it exports can be called from the browser, and must be `async`.

```ts app/post/actions.ts
"use server";

import { db } from "@/lib/db";

export async function addComment(form: FormData) {
  const text = String(form.get("text") ?? "").trim();
  if (!text) return { error: "Write something first." };
  await db.comments.add(text);
  return { added: text };
}

export async function removeComment(id: number) {
  await db.comments.remove(id);
}
```

## Use it in a form

React's `useActionState` keeps the last result, and tells you while the action is running.

```tsx app/post/comment-form.tsx
"use client";

import { useActionState } from "react";
import { addComment } from "./actions";

type Result = Awaited<ReturnType<typeof addComment>> | null;

export function CommentForm() {
  const [result, submit, sending] = useActionState(
    async (_previous: Result, form: FormData) => addComment(form),
    null,
  );
  return (
    <form action={submit}>
      <textarea name="text" aria-label="Comment" />
      <button type="submit" disabled={sending}>
        {sending ? "Sending" : "Comment"}
      </button>
      {result?.error && <p role="alert">{result.error}</p>}
      {result?.added && <p>Your comment is live.</p>}
    </form>
  );
}
```

## Call it from a button

It is a function, so you can call it with ordinary values. `useTransition` tells you while it runs.

```tsx app/post/delete-button.tsx
"use client";

import { useTransition } from "react";
import { useRouter } from "swift-rust/router";
import { removeComment } from "./actions";

export function DeleteButton({ id }: { id: number }) {
  const router = useRouter();
  const [removing, start] = useTransition();
  return (
    <button
      type="button"
      disabled={removing}
      onClick={() =>
        start(async () => {
          await removeComment(id);
          router.refresh();
        })
      }
    >
      Delete
    </button>
  );
}
```

`router.refresh()` makes the page again on the server, so the comment goes from the list. Anything typed elsewhere on the page stays.

## Treat it like a public address

> [!WARNING]
> Anyone can call a server action, with any values, without opening your page. Check who is asking and what they sent every time. Hiding the button is not protection.

## Good to know

- **It also works from a page on the server.** `<form action={addComment}>` sends the form and opens the same page again, without any JavaScript. What the action returns isn't shown, so use [`action.ts`](/docs/guides/forms) when there may be something to say.
- **Errors are hidden.** In production, an error reaches the browser as "Server action failed". Return an `error` for anything the person should read.
- **Values travel as JSON.** Send text, numbers, lists, plain objects, or one `FormData`.
