Database addresses and secret keys don't belong in your code. Keep them in the environment, where each computer that runs your app can have its own.

## Write them down

Make a file called `.env` at the top of your project, with one name and value on each line.

```bash .env
DATABASE_URL=postgres://localhost:5432/shop
PAYMENT_KEY=sk_test_1234
SWIFT_RUST_PUBLIC_SHOP_NAME=Tide Books
```

Read them with `process.env` in any code that runs on the server.

```ts lib/payments.ts
const key = process.env.PAYMENT_KEY;
if (!key) throw new Error("Set PAYMENT_KEY in .env");
```

Checking at the top of the file means that you find out when the app starts, not when the first customer pays. Restart the dev server after changing `.env`.

> [!WARNING]
> Never commit `.env`. Commit a `.env.example` instead, with the names but not the values, so that others know what to fill in.

## What the browser may see

The browser can't read any of them, with one exception. Names that start with `SWIFT_RUST_PUBLIC_` are copied into your JavaScript when you build.

```tsx components/greeting.tsx
"use client";

export function Greeting() {
  return <p>Welcome to {process.env.SWIFT_RUST_PUBLIC_SHOP_NAME}</p>;
}
```

- Write the whole name, as above. `process.env[name]` doesn't work in the browser.
- Anyone can read these values. Use them for names and addresses, never for keys.
- They are fixed when you build. To change one, build again.

## Different values in different places

| File | Used |
|---|---|
| `.env` | Always |
| `.env.local` | Always, for values that are only for your computer |
| `.env.development` | While you run `bun run dev` |
| `.env.production` | When you build |

A value that is already set on the computer wins over every file. That is how a host's settings take priority.

## On your host

Enter your variables in the host's settings, with the same names. They are read when your app runs, so changing one only needs a restart.

> [!WARNING]
> Values found in `.env` files during a build are saved in `dist` as fallbacks. Don't build with your real keys and then share the `dist` folder.
