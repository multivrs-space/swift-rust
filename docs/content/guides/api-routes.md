You need an API when something other than your own page asks for data: a phone app, another service, or a component that updates while the page is open. For your own pages, [read the data directly](/docs/getting-started/data-fetching).

## Answer a request

Name the file `route.ts`, and export a function for each method you accept. The folder is the address, as it is for pages.

```ts app/api/todos/route.ts
import type { RouteHandler } from "swift-rust/router";
import { addTodo, listTodos } from "@/lib/todos";

export const GET: RouteHandler = async () => Response.json(await listTodos());

export const POST: RouteHandler = async ({ body }) => {
  const title = (body as { title?: unknown } | null)?.title;
  if (typeof title !== "string" || !title.trim()) {
    return Response.json({ error: "title is required" }, { status: 400 });
  }
  return Response.json(await addTodo(title.trim()), { status: 201 });
};
```

Try it from a terminal while the dev server is running:

```bash
curl localhost:3210/api/todos

curl localhost:3210/api/todos \
  -H "content-type: application/json" \
  -d '{"title":"Buy paint"}'
```

## What your function receives

| Name | What it is |
|---|---|
| `body` | What was sent. JSON is already turned into an object, and other text is text. It is `null` for uploads. |
| `params` | Values from folder names in brackets. |
| `searchParams` | The part after `?`, as an object. |
| `request` | The standard `Request`, for headers, cookies, the method, and files. |

## One item

```ts app/api/todos/[id]/route.ts
import type { RouteHandler } from "swift-rust/router";
import { findTodo, removeTodo } from "@/lib/todos";

export const GET: RouteHandler<{ id: string }> = async ({ params }) => {
  const todo = await findTodo(params.id);
  if (!todo) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(todo);
};

export const DELETE: RouteHandler<{ id: string }> = async ({ params }) => {
  await removeTodo(params.id);
  return new Response(null, { status: 204 });
};
```

A method you don't export is refused with status 405.

## Which status to send

| Status | When |
|---|---|
| 200 | It worked. This is what you get if you don't choose. |
| 201 | You made something new. |
| 204 | It worked, and there is nothing to say. |
| 400 | What they sent is wrong. Say what to fix. |
| 401 | They need to sign in. |
| 403 | They are signed in, but may not do this. |
| 404 | It doesn't exist. |

## Send something other than JSON

Return any `Response`. This offers a spreadsheet file to download:

```ts app/api/orders.csv/route.ts
import { listOrders } from "@/lib/orders";

export const GET = async () => {
  const orders = await listOrders();
  const rows = orders.map((order) => `${order.id},${order.total}`);
  return new Response(["id,total", ...rows].join("\n"), {
    headers: {
      "content-type": "text/csv",
      "content-disposition": 'attachment; filename="orders.csv"',
    },
  });
};
```

## Receive a file

Read the form from `request`. Check the size and type before you keep anything.

```ts app/api/photos/route.ts
import type { RouteHandler } from "swift-rust/router";

export const POST: RouteHandler = async ({ request }) => {
  const photo = (await request.formData()).get("photo");
  if (!(photo instanceof File) || !photo.type.startsWith("image/")) {
    return Response.json({ error: "Send an image." }, { status: 400 });
  }
  if (photo.size > 5_000_000) {
    return Response.json({ error: "The largest size is 5 MB." }, { status: 413 });
  }
  const name = crypto.randomUUID();
  await Bun.write(`uploads/${name}`, photo);
  return Response.json({ name }, { status: 201 });
};
```

## Receive a webhook

Another service calls your route when something happens. Check that the call is really from them. Most send a shared secret in a header:

```ts app/api/paid/route.ts
import type { RouteHandler } from "swift-rust/router";
import { markPaid } from "@/lib/orders";

export const POST: RouteHandler = async ({ request, body }) => {
  if (request.headers.get("x-secret") !== process.env.WEBHOOK_SECRET) {
    return new Response("Not allowed", { status: 401 });
  }
  await markPaid((body as { order: string }).order);
  return Response.json({ received: true });
};
```

> [!NOTE]
> Some services sign the exact text they sent instead. Get that text with `await request.text()`, and check the signature against it.

## Let other websites call it

Browsers stop other sites from reading your answers unless you allow it.

```ts app/api/public/route.ts
const headers = {
  "access-control-allow-origin": "https://partner.example.com",
  "access-control-allow-headers": "content-type",
};

export const OPTIONS = () => new Response(null, { status: 204, headers });
export const GET = () => Response.json({ open: true }, { headers });
```

## If it fails

An error in your function becomes status 500 with a general message, so nothing private leaks. The real error is in the server's log.
