Import these from `swift-rust/cache`. [Remember slow work](/docs/guides/caching-and-ppr) explains when to use them.

## cache

Wraps a function, and returns one that remembers its answers.

```ts lib/weather.ts
import { cache } from "swift-rust/cache";

async function fetchWeather(city: string) {
  const response = await fetch(`https://api.example.com/weather/${city}`);
  return response.json() as Promise<{ degrees: number }>;
}

export const getWeather = cache(fetchWeather, {
  key: (city) => `weather:${city}`,
  tags: ["weather"],
  revalidate: 600,
});
```

| Option | Type | What it does |
|---|---|---|
| `key` | function | Turns the arguments into a name to keep the answer under. Without it, the function's own name and its arguments are used. |
| `tags` | `string[]` | Labels for `revalidateTag`. |
| `revalidate` | `number` | Seconds to keep the answer. Without it, the answer is kept until cleared. |

Two functions never share answers, even if their keys are the same. If a function throws, nothing is kept.

## revalidateTag

```ts
revalidateTag("weather");
```

Clears every answer with that label.

## revalidatePath

```ts
revalidatePath("/blog");
```

Clears every answer whose key contains that text. It doesn't change pages that were made during the build.

## clearCache

```ts
clearCache();
```

Clears everything. It is mostly useful between tests.

## Where answers are kept

In the memory of one running server. A restart clears them, and two servers don't share them.
