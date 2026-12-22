You will make a guestbook: a page where people leave a message, and everyone can read them. On the way you will use a page, a layout, a database, a form and a component that runs in the browser.

```browser /
### Guestbook
**Ada** wrote: What a lovely site.

**Grace** wrote: Greetings from Arlington.
```

## Start with an empty app

The minimal starter has one page, so nothing gets in the way.

```bash
bun create swift-rust@latest guestbook --minimal --yes --install
cd guestbook
bun run dev
```

Open [localhost:3210](http://localhost:3210) and keep it beside your editor.

## Write the page

Replace everything in `src/app/page.tsx`. A page is a function that returns what people see. The two messages are written by hand for now.

```tsx src/app/page.tsx
const messages = [
  { id: 1, name: "Ada", text: "What a lovely site." },
  { id: 2, name: "Grace", text: "Greetings from Arlington." },
];

export default function GuestbookPage() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl font-bold">Guestbook</h1>
      <ul className="mt-6 grid gap-3">
        {messages.map((message) => (
          <li key={message.id}>
            <strong>{message.name}</strong> wrote: {message.text}
          </li>
        ))}
      </ul>
    </main>
  );
}
```

Save it, and the browser shows the heading and both messages.

## Keep messages in a database

Bun comes with SQLite, a database that lives in one file, so there is nothing to install. This file opens it, makes a table the first time, and offers two functions to the rest of the app.

```ts src/lib/messages.ts
import { Database } from "bun:sqlite";

export interface Message {
  id: number;
  name: string;
  text: string;
}

const db = new Database("guestbook.sqlite", { create: true });
db.run("CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, name TEXT, text TEXT)");

export function listMessages() {
  return db.query<Message, []>("SELECT * FROM messages ORDER BY id DESC").all();
}

export function addMessage(name: string, text: string) {
  db.run("INSERT INTO messages (name, text) VALUES (?, ?)", [name, text]);
}
```

The question marks matter. They keep what people type apart from the SQL, so nobody can write a message that changes your database.

## Read them before the page is made

A file called `loader.ts` runs on the server just before the page beside it. Whatever it returns is handed to the page.

```ts src/app/loader.ts
import { listMessages } from "@/lib/messages";

export default function loader() {
  return listMessages();
}
```

Now use it. There are two changes in the page:

- `useLoaderData` gives you what the loader returned. Your editor knows its type.
- `"use bun"` on the first line makes the page again for every visitor. Without it, the page would be made once when you build, and new messages would never appear.

```tsx src/app/page.tsx
"use bun";

import { useLoaderData } from "swift-rust/router";
import type loader from "./loader";

export default function GuestbookPage() {
  const messages = useLoaderData<typeof loader>();
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl font-bold">Guestbook</h1>
      {messages.length === 0 && <p className="mt-6">Nobody has written yet.</p>}
      <ul className="mt-6 grid gap-3">
        {messages.map((message) => (
          <li key={message.id}>
            <strong>{message.name}</strong> wrote: {message.text}
          </li>
        ))}
      </ul>
    </main>
  );
}
```

```browser /
### Guestbook
Nobody has written yet.
```

## Let people write

A file called `action.ts` runs when someone sends a form on the page beside it. This one checks the message, saves it, and goes back to the page.

```ts src/app/action.ts
import { type ActionContext, redirect } from "swift-rust/router";
import { addMessage } from "@/lib/messages";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  const name = String(form.get("name") ?? "").trim();
  const text = String(form.get("text") ?? "").trim();

  if (!name || !text) return { error: "Please fill in both boxes." };

  addMessage(name, text);
  redirect("/", 303);
}
```

Then add the form. `useActionData` gives you what the action returned, which is where the error message comes from.

```tsx src/app/page.tsx
"use bun";

import { useActionData, useLoaderData } from "swift-rust/router";
import type action from "./action";
import type loader from "./loader";

export default function GuestbookPage() {
  const messages = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl font-bold">Guestbook</h1>

      <form method="post" className="mt-6 grid gap-3">
        <input name="name" placeholder="Your name" className="border p-2" />
        <textarea name="text" placeholder="Your message" className="border p-2" />
        {result?.error && <p role="alert">{result.error}</p>}
        <button type="submit" className="bg-black p-2 text-white">
          Sign the guestbook
        </button>
      </form>

      <ul className="mt-6 grid gap-3">
        {messages.map((message) => (
          <li key={message.id}>
            <strong>{message.name}</strong> wrote: {message.text}
          </li>
        ))}
      </ul>
    </main>
  );
}
```

Write a message and send it. Then send an empty form to see the error.

> [!NOTE]
> The page has sent no JavaScript to the browser so far. This is an ordinary HTML form, so it works on slow connections and old phones too.

## Add something that moves

Counting letters while someone types has to happen in the browser. Put that part in its own file, and start the file with `"use client"`.

```tsx src/components/message-box.tsx
"use client";

import { useState } from "react";

export function MessageBox() {
  const [length, setLength] = useState(0);
  return (
    <label className="grid gap-1">
      <textarea
        name="text"
        maxLength={200}
        placeholder="Your message"
        className="border p-2"
        onChange={(event) => setLength(event.target.value.length)}
      />
      <span>{200 - length} letters left</span>
    </label>
  );
}
```

In the page, import it and use `<MessageBox />` where the `<textarea>` was. Only this small component is sent as JavaScript. The rest of the page stays as it was.

```tsx src/app/page.tsx
import { MessageBox } from "@/components/message-box";

// …inside the form, in place of the <textarea>
<MessageBox />
```

## Give it a title

Pages can export their own title and description. They appear in the browser tab, in search results, and when someone shares the link.

```tsx src/app/page.tsx
export const metadata = {
  title: "Guestbook",
  description: "Leave a message and read what others wrote.",
};
```

## Build it

Stop the dev server, then make the version you would put online and try it:

```bash
bun run build
cd dist
PORT=8080 bun server.mjs
```

Open [localhost:8080](http://localhost:8080). It starts with an empty guestbook, because the database file is looked for in the folder you start the server from.

## What you learned

- A page is a function in `page.tsx`, and its folder decides its address.
- `loader.ts` gets data before the page, and `action.ts` handles a form after it is sent.
- `"use bun"` makes a page for every request, and `"use client"` runs a component in the browser.

From here, read [When a page is made](/docs/getting-started/rendering-modes) to understand that last point fully. Or add [sign-in](/docs/guides/auth) so that people can delete their own messages.
