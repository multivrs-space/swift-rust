Find the sentence that matches what you see.

## Starting

### The terminal says that Bun is required

Bun is missing or older than 1.3. Install the newest version, then open a new terminal.

```bash
curl -fsSL https://bun.sh/install | bash
```

### The port is already in use

Another program has it, often an older copy of your own app. Choose another port:

```bash
bun run dev --port 4000
```

### Module not found

Run `bun install` first. If the name starts with `@/`, check that the file is inside `src`, and that `tsconfig.json` still has the `@/*` line from the starter.

## Pages

### My page is a 404

The file must be named `page.tsx` and be inside a folder in `app`. If the project has a `src` folder, `app` has to be in there. The dev server warns you when it finds one in the wrong place.

### It works in development, but the build shows old data

The page was made once, when you built. Add `"use bun"` as the first line. [When a page is made](/docs/getting-started/rendering-modes) explains why.

### searchParams is empty after I build

This is the same cause. Add `"use bun"`.

### A page with brackets is a 404 after I build

You have `generateStaticParams`, and the address isn't in its list. Add it to the list. Or remove the function and add `"use bun"`, so that every address works.

### The build says that a page timed out or failed

Pages without `"use bun"` run while you build. Check that the build can reach your database and any service the page calls. If the page redirects, it needs `"use bun"`.

## The browser

### Clicking does nothing

The component runs only on the server. Put `"use client"` on the first line of its file.

### "window is not defined"

Client components are drawn on the server first, and it has no window. Move the code into `useEffect` or an event handler.

### A warning about a hydration mismatch

The server and the browser drew different things. Usual causes are the current time, random numbers, and reading `localStorage` while drawing. Start with a fixed value, and change it in `useEffect`.

### An environment variable is undefined

In the browser, only names that start with `SWIFT_RUST_PUBLIC_` exist, and you must write the whole name. On the server, restart after changing `.env`.

## Forms and requests

### "Body already used"

What was sent can be read only once. Call `request.json()` or `ctx.formData()` one time, and keep the result.

### My form does nothing

A form on a page needs `method="post"` and an `action.ts` in the same folder, and the page needs `"use bun"`. If you passed it a server action, the file with the action must start with `"use server"`.

### My cookie isn't saved

A page made during the build can't set one. Add `"use bun"`, or [set it in an action or a route](/docs/guides/cookies-and-headers).

### My guard doesn't run

The page or its layout needs both `"use bun"` and `"use guard"`.

## Images and fonts

### SR0151 about a missing blur

Every `Image` needs `placeholder="blur"` and a `blurDataURL` that starts with `data:`. [This script](/docs/getting-started/images) makes them.

### An image from another site doesn't load

Give `Image` a `loader`, such as `loader={({ src }) => src}`.

### The font doesn't change

Check that the font's `className` or `variable` is on `<html>`. If you used `variable`, your CSS has to use that variable as well.

## Still stuck

Delete the working files, and start again. This fixes most problems that make no sense.

```bash
rm -rf .swift-rust dist node_modules
bun install
bun run dev
```

If it still happens, [open an issue](https://github.com/multivrs-space/swift-rust/issues). Include your version of Bun, what you expected, and the smallest page that shows the problem.
