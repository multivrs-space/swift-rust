Put `action.ts` beside a page, and it runs whenever someone sends a form there. You write ordinary HTML, and there is no API to build.

## A form and its action

The form posts to the page it is on, because it has no `action` attribute. The page needs `"use bun"`, since it has to answer each person.

```tsx app/contact/page.tsx
"use bun";

import { useActionData } from "swift-rust/router";
import type action from "./action";

export default function ContactPage() {
  const result = useActionData<typeof action>();
  if (result?.sent) return <p>Thank you. We'll reply within a day.</p>;

  return (
    <form method="post">
      <label>
        Email
        <input name="email" type="email" defaultValue={result?.email} />
      </label>
      <label>
        Message
        <textarea name="message" />
      </label>
      {result?.error && <p role="alert">{result.error}</p>}
      <button type="submit">Send</button>
    </form>
  );
}
```

The action reads the form by each field's `name`. Whatever it returns goes to `useActionData` in the page.

```ts app/contact/action.ts
import type { ActionContext } from "swift-rust/router";
import { saveMessage } from "@/lib/messages";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const email = String(form.get("email") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();

  if (!email.includes("@")) return { error: "Check your email address.", email };
  if (!message) return { error: "Write a message first.", email };

  await saveMessage({ email, message });
  return { sent: true };
}
```

## What happens when someone presses Send

1. The browser sends the form to `/contact`.
2. `action.ts` runs. It checks the values and saves them.
3. The page is made again, this time with the action's result.
4. The person sees either the thank-you message, or the form with what went wrong and their email still filled in.

> [!WARNING]
> Always check the values in the action. Attributes such as `required` help honest people, but anyone can send your server whatever they like.

## Go somewhere else afterwards

After creating something, send people to it. Status 303 tells the browser to open the new address normally, so pressing Reload doesn't send the form twice.

```ts app/books/new/action.ts
import { type ActionContext, redirect } from "swift-rust/router";
import { addBook } from "@/lib/books";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const title = String(form.get("title") ?? "").trim();
  if (!title) return { error: "A book needs a title." };

  const book = await addBook(title);
  redirect(`/books/${book.slug}`, 303);
}
```

## Check many fields

For more than two or three fields, a library such as [Zod](https://zod.dev) keeps the rules in one place and gives you a message for each field.

```ts app/join/action.ts
import type { ActionContext } from "swift-rust/router";
import { z } from "zod";

const Member = z.object({
  name: z.string().min(1, "Tell us your name."),
  age: z.coerce.number().min(18, "You must be 18 or older."),
});

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const member = Member.safeParse(Object.fromEntries(form));
  if (!member.success) return { errors: z.flattenError(member.error).fieldErrors };
  return { welcome: member.data.name };
}
```

## Accept a file

A file arrives as a `File`. Check its size and type before keeping it, and choose the name yourself.

```ts app/photos/action.ts
import type { ActionContext } from "swift-rust/router";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return { error: "Choose a photo." };
  if (!photo.type.startsWith("image/")) return { error: "That isn't an image." };
  if (photo.size > 5_000_000) return { error: "Choose a photo smaller than 5 MB." };

  await Bun.write(`uploads/${crypto.randomUUID()}`, photo);
  return { saved: true };
}
```

```tsx app/photos/page.tsx
<form method="post" encType="multipart/form-data">
  <input type="file" name="photo" accept="image/*" />
  <button type="submit">Upload</button>
</form>
```

## Two buttons, one form

Give each button a `name` and `value`. Only the one that was pressed is sent.

```tsx app/draft/page.tsx
<form method="post">
  <textarea name="text" />
  <button type="submit" name="do" value="save">Save draft</button>
  <button type="submit" name="do" value="publish">Publish</button>
</form>
```

In the action, `form.get("do")` is either `save` or `publish`.

## Without leaving the page

To show a spinner, or update a list without making the page again, call a [server action](/docs/guides/server-actions) from a client component.
