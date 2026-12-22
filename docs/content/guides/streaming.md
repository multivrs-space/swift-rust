Some answers arrive in pieces: a progress bar, a chat, text from an AI model. Send each piece when it is ready, over one request that stays open.

## Send the pieces

`stream.ts` answers at its folder's address. Return a `ReadableStream`, and add to it whenever you have something new.

```ts app/api/progress/stream.ts
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function stream() {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      for (let done = 0; done <= 100; done += 20) {
        controller.enqueue(encoder.encode(`data: ${done}\n\n`));
        await wait(500);
      }
      controller.close();
    },
  });
}
```

Each message is the word `data:`, your text, and an empty line. Browsers understand this format by themselves.

## Show them as they arrive

`EventSource` opens the connection and calls you for each message.

```tsx components/progress.tsx
"use client";

import { useEffect, useState } from "react";

export function Progress() {
  const [done, setDone] = useState(0);

  useEffect(() => {
    const source = new EventSource("/api/progress");
    source.onmessage = (event) => {
      setDone(Number(event.data));
      if (event.data === "100") source.close();
    };
    return () => source.close();
  }, []);

  return (
    <progress max={100} value={done}>
      {done}%
    </progress>
  );
}
```

> [!WARNING]
> Close it when you have the last message. `EventSource` connects again by itself when a stream ends, so your server would start over.

## Send more than text

Turn an object into JSON on one side, and back on the other.

```ts
controller.enqueue(encoder.encode(`data: ${JSON.stringify({ step: 2, name: "Resize" })}\n\n`));
```

```ts
source.onmessage = (event) => {
  const { step, name } = JSON.parse(event.data);
};
```

## Pass on another service's stream

If you already have a stream, return it. The pieces go straight through.

```ts app/api/answer/stream.ts
export const contentType = "text/plain; charset=utf-8";

export default async function stream() {
  const response = await fetch("https://ai.example.com/answer", {
    headers: { authorization: `Bearer ${process.env.AI_KEY}` },
  });
  return response.body;
}
```

## Show a page before it is ready

You don't need any of this to send the fast parts of a page first. Add a [`loading.tsx`](/docs/routing/loading), or wrap the slow part in `Suspense`.
