Use it for JSON, files, redirects, and requests from other services. Export a function for each method you accept.

```ts app/api/books/[id]/route.ts
import type { RouteHandler } from "swift-rust/router";
import { findBook } from "@/lib/books";

export const GET: RouteHandler<{ id: string }> = async ({ params }) => {
  const book = await findBook(params.id);
  if (!book) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(book);
};
```

You can export `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD` and `OPTIONS`.

## What it receives

One object, with these fields:

| Field | What it is |
|---|---|
| `body` | What was sent. JSON is parsed, and other text is text. It is `null` for uploads and other files. |
| `params` | The parts of the address in square brackets. |
| `searchParams` | The part after `?`. |
| `request` | The standard `Request`. You can read what was sent from it too, with `json()`, `text()`, `formData()` or `arrayBuffer()`. |

## What it returns

| Return | The caller gets |
|---|---|
| A `Response` | Exactly that. |
| An ordinary object | The object as JSON, with status 200. |

## Good to know

- It can live anywhere in `app`. Many people keep them in `app/api`.
- A folder can't have both a `page.tsx` and a `route.ts`.
- It always runs on request, so it doesn't need `"use bun"`.
- Other methods get status 405, and a list of the allowed ones.
- If it throws, the caller gets status 500 with a general message. The error itself goes to your log.
- Guards and proxies don't run for it.

[Make an API](/docs/guides/api-routes) has more examples.
