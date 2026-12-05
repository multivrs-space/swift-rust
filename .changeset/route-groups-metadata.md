---
"swift-rust": minor
---

Support route groups: `(name)` folders share layouts without adding a URL segment, in development,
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
