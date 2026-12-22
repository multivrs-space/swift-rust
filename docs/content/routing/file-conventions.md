Swift Rust looks for these names inside `app`. Every other file is yours, and does nothing until you import it. All of them are optional except the root `layout.tsx` and at least one `page.tsx`.

## Files for one page

Put them in the page's folder.

| File | What it does |
|---|---|
| [`page.tsx`](/docs/routing/page) | What people see. |
| [`loader.ts`](/docs/routing/loader) | Gets the page's data. |
| [`action.ts`](/docs/routing/action) | Handles a form posted to the page. |
| [`schema.ts`](/docs/routing/more-files) | Converts values from the address. |
| [`state.ts`](/docs/routing/more-files) | Hands data to scripts in the browser. |
| [`seo.tsx`](/docs/routing/more-files) | Adds facts for search engines. |
| [`revalidate.ts`](/docs/routing/more-files) | Says how long the page may be reused. |
| [`variant.tsx`](/docs/routing/more-files) | Shows different versions to different people. |

## Files for a folder and everything in it

| File | What it does |
|---|---|
| [`layout.tsx`](/docs/routing/layout) | Wraps the pages, and stays while people move between them. |
| [`template.tsx`](/docs/routing/layout) | Wraps the pages, and starts again for each one. |
| [`loading.tsx`](/docs/routing/loading) | Shown while a page is being made. |
| [`error.tsx`](/docs/routing/error) | Shown when a page breaks. |
| [`not-found.tsx`](/docs/routing/not-found) | Shown when something is missing. At the top of `app`, it is your 404 page. |
| [`config.ts`](/docs/routing/more-files) | Sets headers, and how long pages may be reused. |
| [`guard.ts`](/docs/routing/guard) | Decides who may come in. |
| [`proxy.ts`](/docs/routing/proxy) | Runs before the pages you choose. |

## Files that answer without a page

| File | What it does |
|---|---|
| [`route.ts`](/docs/routing/route) | Answers with JSON, a file, or anything else. |
| [`rpc.ts`](/docs/routing/rpc-and-stream) | Offers several named functions at one address. |
| [`stream.ts`](/docs/routing/rpc-and-stream) | Sends an answer in pieces. |

## Files for the whole site

These go at the top of `app`.

| File | What it does |
|---|---|
| [`global-error.tsx`](/docs/routing/error) | The last resort, when the root layout breaks. |
| [`robots.ts`, `sitemap.ts`](/docs/routing/site-files) | Instructions for search engines. |
| [`manifest.ts`](/docs/routing/site-files) | Describes the app to phones. |
| [`i18n.ts`](/docs/routing/site-files) | Chooses each visitor's language. |
| [`prefetch.ts`, `pending.tsx`, `transition.tsx`](/docs/routing/site-files) | Control moving between pages. |
| [`shell.tsx`](/docs/routing/layout) | Writes the `<html>` tag, if you don't want to in the layout. |
| `favicon.ico`, `favicon.svg` | The icon in the browser's tab. |

`instrumentation.ts` goes one level up, [beside `app`](/docs/routing/site-files).

## The order they run in

This is what happens when someone opens a page that has `"use bun"`. Any step can stop the visit, and then the rest don't run.

1. `proxy.ts` may send the visitor elsewhere.
2. `i18n.ts` chooses a language.
3. `schema.ts` converts the address.
4. `guard.ts` checks who it is, from the outer folder to the inner one.
5. `action.ts` runs, if a form was sent.
6. `loader.ts` gets the data. Loaders in outer folders run at the same time.
7. `state.ts`, `seo.tsx` and `revalidate.ts` run.
8. The layouts, the template and the page are drawn.

> [!NOTE]
> A page without `"use bun"` goes through this once, while you build. After that it is a file, so nothing runs when people open it.
