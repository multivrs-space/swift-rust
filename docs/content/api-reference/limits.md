Swift Rust is young. These are the gaps we know about, with what to do in the meantime.

## Pages

| What | Do this instead |
|---|---|
| On the first load, `loading.tsx` isn't shown while a `loader.ts` is working. | Load slow things [in the page](/docs/routing/loading). |
| A page made during the build has empty `searchParams`. | Use [`"use bun"`](/docs/getting-started/rendering-modes). |
| `proxy.ts` and `guard.ts` don't run for pages that are files, or for `route.ts`. | Use `"use bun"` for the page. In a route, [check the visitor yourself](/docs/guides/protect-pages). |

## Data and media

| What | Do this instead |
|---|---|
| Pictures aren't made smaller, except on Vercel. | Save them at a sensible size, or use an image service with a `loader`. |
| `opengraph-image.tsx` isn't supported. | Put a finished picture in `public`, and name it in [`metadata`](/docs/guides/metadata). |
| Cached answers aren't shared between servers. | Keep them in a database, if you run more than one. |
| In development, a list kept in a variable can differ between two pages, because each page is built by itself. | Keep data in a database or a file. |

## Tell us about others

If something here blocks you, or you found something new, [open an issue](https://github.com/multivrs-space/swift-rust/issues). It helps us decide what to fix first.
