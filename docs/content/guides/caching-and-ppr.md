If something is slow and doesn't change every second, do it once and keep the answer. There are two places to keep it: in your server's memory, or in front of your server.

> [!NOTE]
> First check that you need this. A page without `"use bun"` is made once when you build, and that is the simplest cache there is.

## Keep the result of a function

Wrap the slow function in `cache`. The first call does the work. Later calls with the same arguments get the kept answer.

```ts lib/rates.ts
import { cache } from "swift-rust/cache";

async function fetchRates(currency: string) {
  const response = await fetch(`https://api.example.com/rates/${currency}`);
  return response.json() as Promise<Record<string, number>>;
}

export const getRates = cache(fetchRates, {
  key: (currency) => `rates:${currency}`,
  tags: ["rates"],
  revalidate: 3600,
});
```

Then call `getRates("eur")` like any other function.

| Option | What it does |
|---|---|
| `key` | The name the answer is kept under. Start it with a word no other cached function uses. |
| `revalidate` | How many seconds to keep it. Leave it out to keep it until you clear it. |
| `tags` | Labels that let you clear it early. |

Without a `key`, the arguments themselves are used, written as JSON. That works well for text and numbers.

## Keep everything in a file

Write `"use cache"` at the top of a file, and every `async` function it exports remembers its answers.

```ts lib/stats.ts
"use cache";

import { db } from "@/lib/db";

export async function countOrders(year: number) {
  return db.orders.count({ year });
}
```

The answers are kept until the server restarts or you call `clearCache()`. Use `cache` when they should be made again after a while.

## Clear it when something changes

After you save new data, clear everything with that label. The next call does the work again.

```ts app/admin/rates/action.ts
import { revalidateTag } from "swift-rust/cache";
import { type ActionContext, redirect } from "swift-rust/router";
import { saveRate } from "@/lib/db";

export default async function action(ctx: ActionContext) {
  const form = await ctx.formData();
  await saveRate(String(form.get("currency")), Number(form.get("rate")));
  revalidateTag("rates");
  redirect("/admin/rates", 303);
}
```

## Never keep private things

Everyone shares the same memory. If the answer depends on who is asking, put the person in the key, or don't cache it at all.

```ts
export const getOrders = cache(fetchOrders, {
  key: (userId) => `orders:${userId}`,
  revalidate: 60,
});
```

## Keep a whole page in front of your server

Export `revalidate` from a page to tell the network between you and your visitors how many seconds it may reuse the page.

```tsx app/news/page.tsx
import { listNews } from "@/lib/news";

export const revalidate = 60;

export default async function NewsPage() {
  const news = await listNews();
  return <h1>{news.length} stories</h1>;
}
```

For up to a minute, people get the kept copy. After that, the next person still gets the old one at once, while a new one is made for everyone after them.

- The page is made on request, so you don't need `"use bun"` as well.
- For a whole folder, set it in [`config.ts`](/docs/routing/more-files). To work the time out for each page, write a [`revalidate.ts`](/docs/routing/more-files).
- Something has to do the keeping, such as your host's network or a caching web server. On its own, your app only sends the instruction.
- Don't use it on pages that show anything personal.

## Limits

Results live in one server's memory. They are gone after a restart, and two servers don't share them.
