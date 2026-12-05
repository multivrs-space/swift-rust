---
"swift-rust": minor
---

Hydrate client components as one React tree that shares a single copy of React. Client providers
can wrap server-rendered children, so React context reaches every client component beneath them,
and `asChild`-style components can clone server-rendered elements. Pages, layouts, and templates
can be client components. Layouts stay mounted, with their client state, across client navigation;
pages remount when their params change. Add `usePathname`, `useSearchParams`, `useParams`, and
`useRouter` to `swift-rust/router`. A root layout that renders `<html>` now owns the document, as
in Next.js, in development and in production. Production functions apply `shell.tsx`. Client
bundles are built once per deployment, inline only public environment variables, and a browser on
an older deployment reloads instead of mixing bundles. In-page `#hash` links no longer reload the
page.
