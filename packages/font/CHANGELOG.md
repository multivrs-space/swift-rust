# @swift-rust/font

## 0.4.0

### Minor Changes

- Remove the bundled local fonts. `localFont` stays, for your own files.
- Add the 34 Google families that were missing, such as `Geist_Pixel`, `Noto_Color_Emoji` and `Sunflower`.
- Every family now also has the name Next.js uses, such as `Open_Sans`, so imports copied from a Next.js app work. The one-word names stay.
- Remove 112 names that Google Fonts doesn't have, such as `Iosevka` and `Pretendard`. They never loaded. Use `localFont` with the font's own file.

## 0.3.3

### Patch Changes

- 1314a72: Point package homepage and repository metadata at swift-rust.multivrs.space and github.com/multivrs-space/swift-rust.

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
