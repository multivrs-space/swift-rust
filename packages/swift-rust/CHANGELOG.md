# swift-rust

## 1.15.2

### Patch Changes

- `swift-rust update` installs the newest version of a package that `package.json` lists as `latest`. With Bun, the version in the lockfile stayed.

## 1.15.1

### Patch Changes

- A client component that a package re-exports from a file without `"use client"` hydrates when a server file imports it. A provider imported that way into a layout was missing in the browser, so client components inside it couldn't read its context.
- In finished builds, a client component that another client component imports through a re-export is part of that component, as in dev. It was rendered as an island of its own.

## 1.15.0

### Minor Changes

- `swift-rust update` also updates `@swift-rust/ui` when the project lists it, then the components you added. Files you changed are left alone. Updating to a chosen tag or version still changes only `swift-rust`.

## 1.14.1

### Patch Changes

- M4A, AAC, WAV, FLAC, OGG, Opus and WebA files in `public` are served with their own content type, in dev and in finished builds. They were sent as `application/octet-stream`, which Safari can refuse to play.

## 1.14.0

### Minor Changes

- `error.tsx`, `error-recovery.tsx` and `global-error.tsx` are shown when a page fails on the server, with status 500. In production the message is replaced by a general one and `error.digest`, so its text no longer reaches the browser.
- `loading.tsx` and `Suspense` placeholders are sent before the page is ready, on the first load and on client navigation.
- `swift-rust start` runs the finished build in `dist`.
- Server actions work in forms on server pages, `.bind()` included, without JavaScript.
- `"use cache"`, `variant.tsx`, `headers` in `config.ts`, nested `not-found.tsx`, `manifest.ts`, and the `dynamic` and `revalidate` exports now work in finished builds.
- `Script` follows its `strategy`.
- The `localFont`-based DX Slight, Zimula, Varent Grotesk and Lausanne exports are gone from `swift-rust/font/local`. Use `localFont` with your own files.

- Errors in the browser lead to your own file and line, in the terminal and in the Issues panel, with what to change. This covers pages that differ between the server and the browser, missing keys, wrong nesting, errors in event handlers and rejected promises.

### Patch Changes

- Content passed into a client component keeps `tabindex`, `colspan`, `stroke-width` and similar attributes without a warning from React.
- Ids from `useId()` are the same in the server's HTML and in the browser, in development and in finished builds.
- The dev tools follow the page between light and dark, at once. Choose Dark or Light under Preferences to keep one.
- The Issues panel keeps its place while you scroll, and can copy every error at once.
- `request.json()`, `request.formData()` and file uploads work in `route.ts`.
- `ctx.cookies.set()` and a returned `Response` work in `action.ts`.
- `rewrite()` runs each proxy at most once per request, so it can't loop.
- `ctx.parent()` in a loader resolves to the parent loader's data.
- Pages below a `[param]` folder are built. A page that redirects during the build becomes a function.
- Google fonts whose thin weights start at 100 and end at 300 or 400 download correctly.
- `cache()` keeps the answers of two functions with the same name apart.

## 1.13.0

### Minor Changes

- 679eda1: Support route groups: `(name)` folders share layouts without adding a URL segment, in development,
  prerendering, and production functions. `route.ts` handlers now work anywhere under `app/`, not
  only under `app/api`, including inside route groups and dynamic segments. Metadata now follows
  Next.js: title templates apply to child segments, `title.absolute` skips them, `metadataBase`
  resolves relative canonical, Open Graph and Twitter URLs, and `robots` (with `googleBot`),
  `alternates`, `icons`, `authors`, `verification`, `manifest` and the other Next.js fields render.
  Layouts can use `generateMetadata`, and layouts and pages can export `viewport` or
  `generateViewport` for `themeColor` and `colorScheme`. Client navigation swaps the whole metadata
  block. Adds the `Viewport`, `ResolvingMetadata` and `MetadataRoute` types. Pages and
  `generateMetadata` now receive `searchParams` (the query string) alongside `params`, as in Next.js.

  `notFound()` and `redirect()` now set the response status when the page renders inside a client
  component (such as a provider in the root layout), in development and in production, and a
  request-time page that calls `notFound()` on Multivrs gets the app's not-found page.

- 1314a72: Dev errors now print rustc-style diagnostics with a code, a source frame, and a concrete suggested fix. The dev indicator is a transparent circular button with the Swift Rust mark, an issues list, route and performance details, and preferences.
- d075c52: Add `<SafeHtml>` origin-aware cryptographic HTML verification boundary and `createTrustedHtml` to replace `dangerouslySetInnerHTML`. Add embedded WebKit JavaScriptCore C-FFI engine in `crates/runtime`, WASM SPA navigator in `crates/runtime`, and pure-Rust UI component system in `crates/swift-rust-core`.
- d075c52: Add Server Actions (`"use server"`), `<Form action={...}>`, Partial Prerendering (PPR) streaming shell, `<Script>` component, and native Rust router matchit dynamic segment normalization.
- 679eda1: Hydrate client components as one React tree that shares a single copy of React. Client providers
  can wrap server-rendered children, so React context reaches every client component beneath them,
  and `asChild`-style components can clone server-rendered elements. Pages, layouts, and templates
  can be client components. Layouts stay mounted, with their client state, across client navigation;
  pages remount when their params change. Add `usePathname`, `useSearchParams`, `useParams`, and
  `useRouter` to `swift-rust/router`. A root layout that renders `<html>` now owns the document, as
  in Next.js, in development and in production. Production functions apply `shell.tsx`. Client
  bundles are built once per deployment, inline only public environment variables, and a browser on
  an older deployment reloads instead of mixing bundles. In-page `#hash` links no longer reload the
  page.

### Patch Changes

- cd67ce4: Keep Windows drive paths, UNC paths, and POSIX absolute paths inside development SSR bundles so
  the dev server no longer triggers a zero-chunk Bun build on Windows.
- 88834c0: Automatically advance to the next available port when the requested development port is already
  in use.
- 1314a72: Point package homepage and repository metadata at swift-rust.multivrs.space and github.com/multivrs-space/swift-rust.
- Updated dependencies [1314a72]
  - @swift-rust/font@0.3.3
  - @swift-rust/image@1.1.3
  - @swift-rust/video@0.2.3
  - @swift-rust/pdf@0.2.4
  - @swift-rust/env@0.2.3

## 1.12.1

### Patch Changes

- **API routes now deploy.** `swift-rust build` bundles every `app/api/**/route.ts` for both targets. Previously they worked in dev but returned 404 in production, including the six routes in the `create-swift-rust` template. On Multivrs they run in `dist/server.mjs` and are listed in `multivrs-build.json`, along with an `/api(?:/.*)?` catch-all that returns dev's JSON 404. On Vercel they run in one `/_swift-rust/endpoints` function. Matching precedence, the handler context (`{ request, params, query, body, searchParams }`), JSON/text responses, 405 + `Allow`, and the JSON 404 all match `swift-rust dev`, which now uses the same code.
- **Server actions now deploy.** `POST /_swift-rust/action` is served in production on both targets. Only modules with `"use server"` (or named `actions.ts` / `action.ts`) are bundled and callable; any other `path#export` id gets a 404. `<Form action={fn}>` on server-rendered pages now carries its action id.
- **`rpc.ts` and `stream.ts` handlers now deploy** on both targets. Pages whose folder has an `rpc.ts` are no longer prerendered, because `GET` on that path returns the procedure list, as in dev.
- In production, API route, action and rpc errors return a generic 500 instead of the error message; the real error is logged and passed to `instrumentation.onRequestError`. Built server routes now call `onRequestError` for these endpoints.
- Fixed `swift-rust dev` never calling `instrumentation.onRequestError` for API route errors. It referenced an undefined variable, and the resulting error was swallowed.

## 1.12.0

### Minor Changes

- `swift-rust build` now supports build targets. **Multivrs is the new default target.**
  - `--target multivrs` (default) writes `dist/multivrs-build.json`, a self-contained `dist/server.mjs` (all dependencies bundled; start it with `bun server.mjs`, listening on `0.0.0.0:$PORT`) and `dist/static/` for the CDN. Prerendered pages are `"wasm"` routes. Request-time routes are `"ssr"` on `"bun"`. Images are served by the server at `/_swift-rust/image`. Runtime env vars are read from `process.env` at request time, with `.env.production` values as defaults.
  - `--target vercel` keeps the existing `.vercel/output` (Build Output API v3) output unchanged, including `vercel.json` `"bunVersion"` and `/_vercel/image` rewrites.
  - With no flag, the build uses `"target"` from `swift-rust.config.json`, then `vercel` when `VERCEL=1` is set (as on Vercel builds), otherwise `multivrs`. Existing Vercel deployments keep working with no changes.

### Patch Changes

- `swift-rust build` no longer leaves its prerender dev server running after it finishes. The orphaned process kept stdout/stderr open, which could hang CI pipelines that capture build output.

## 1.0.0

### Major Changes

- swift-rust

## 0.2.1

### Patch Changes

- 15da4e2: Add `swift-rust build` command (Vercel Build Output API v3 adapter). Emits `.vercel/output/` with `config.json` + static HTML for Vercel deployment. Works with `bun run build` in the docs site.

## 0.2.0

### Minor Changes

- 03d231c: Initial public release of the swift-rust monorepo.

  13 packages publishing together at v0.1.0:

  - `swift-rust` — the core framework (TSX-first, Rust rendering, single-binary deploy)
  - `create-swift-rust` — `bun create swift-rust` scaffolder
  - `@swift-rust/image` — drop-in `<Image>` component
  - `@swift-rust/font` — `<Font>` with Google + local fonts
  - `@swift-rust/pdf` — `<Pdf>` viewer + low-level PDF primitives
  - `@swift-rust/video` — `<Video>` with HTML5, YouTube, Vimeo, lightbox modes
  - `@swift-rust/ui` — shadcn-style component registry
  - `@swift-rust/env` — validated `.env` loader
  - `@swift-rust/mdx` — MDX support
  - `@swift-rust/codemod` — automated refactors
  - `@swift-rust/bundle-analyzer` — bundle size visualization
  - `@swift-rust/eslint-config` — shared lint config
  - `@swift-rust/eslint-plugin` — framework-specific ESLint rules

### Patch Changes

- Updated dependencies [ece74b8]
- Updated dependencies [03d231c]
  - @swift-rust/image@1.0.0
  - @swift-rust/pdf@0.2.0
  - @swift-rust/video@0.2.0
  - @swift-rust/env@0.2.0
  - @swift-rust/font@0.2.0
