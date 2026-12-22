Both files answer at their folder's address, in place of a page. You can do the same with [`route.ts`](/docs/routing/route). These save some typing in two common cases.

## rpc.ts

Export several named functions at one address. Each checks its input before it runs.

```ts app/api/shop/rpc.ts
import { z } from "zod";
import { countStock, reserve } from "@/lib/stock";

export const procedures = {
  stock: {
    input: z.object({ book: z.string() }),
    handler: (input: { book: string }) => countStock(input.book),
  },
  reserve: {
    input: z.object({ book: z.string(), copies: z.number().int().positive() }),
    handler: (input: { book: string; copies: number }) => reserve(input.book, input.copies),
  },
};
```

Call one by posting its name and input. The answer is in `data`.

```bash
curl localhost:3210/api/shop \
  -H "content-type: application/json" \
  -d '{"procedure":"stock","input":{"book":"slack-water"}}'

# {"data":4}
```

- Input that doesn't fit gets status 400, and your function doesn't run.
- `GET` returns the names of all the functions. Don't put secrets in them.
- `input` can be any object with a `safeParse` function, as in Zod.

## stream.ts

Return a `ReadableStream`, and each piece is sent as soon as you add it.

```ts app/api/ticks/stream.ts
export default function stream() {
  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval>;
  return new ReadableStream({
    start(controller) {
      timer = setInterval(() => {
        controller.enqueue(encoder.encode(`data: ${Date.now()}\n\n`));
      }, 1000);
    },
    cancel() {
      clearInterval(timer);
    },
  });
}
```

`cancel` runs when the visitor leaves. Stop your work there, or it goes on for nobody.

The type is `text/event-stream`. To send something else, export `contentType`. [Send updates as they happen](/docs/guides/streaming) shows the browser's side.
