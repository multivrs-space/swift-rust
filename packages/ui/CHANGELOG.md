# @swift-rust/ui

## 0.34.1

### Patch Changes

- `swift-rust-ui update` recognises components that a formatter has been over. They were listed as changed and left behind.
- `swift-rust-ui update --overwrite` adds the files that the replaced components need.
- `swift-rust-ui update` installs the newest version when `package.json` lists the package as `latest`. With Bun, the version in the lockfile stayed.

## 0.34.0

### Minor Changes

- Add `RecordFan`: a fan of album covers. The record in the middle one slides out and spins, and the button takes its color from the cover.

## 0.33.0

### Minor Changes

- Add `swift-rust-ui update`: updates the package, then the components in your project. A file you changed is listed and left alone, unless you pass `--overwrite`.

### Patch Changes

- The CLI runs on Node versions before 24.2. It ended without doing anything there.

## 0.32.0

### Minor Changes

- Add `TitleArc`: a list of titles that turns along an arc beside a picture. The chosen title fills with color, and the pictures blur into each other as the list turns.

## 0.31.0

### Minor Changes

- Add `PhotoTunnel`: a tunnel of photos to glide through. The view turns toward the pointer, holding speeds it up, and a pressed photo flies out of the wall.

## 0.30.0

### Minor Changes

- Add `PhotoLine`: photos pegged to washing lines. They sway in the wind and swing when the pointer passes, the lines can be pulled along, and a pressed photo comes off its peg and opens.

## 0.29.0

### Minor Changes

- Add `TapeShelf`: a box of cassettes and a player. A tape flies out of the box into the player, and its reels wind while the sound plays.

## 0.28.0

### Minor Changes

- Add `SlideWheel`: a slide projector for pictures. A round tray of slides turns by itself, by dragging or with the arrow keys, and the next picture comes into focus in the light.

## 0.27.0

### Minor Changes

- Add `GoldenSeams`: words like broken pottery mended with gold. Cracks run through the letters by themselves and under the pointer, gold fills them, and a press breaks the letters apart until they fly back together.

## 0.26.0

### Minor Changes

- Add `JellyLetters`: letters made of jelly. They wobble and hop by themselves and dodge the pointer, people can pull one and let it go, and a press sends a wave of jumps through the word.

## 0.25.0

### Minor Changes

- Add `FoggyWindow`: words written with a finger on a steamed-up window. Drops run down from the letters, the pointer wipes the glass, and a press breathes on it so the next words get written.

## 0.24.0

### Minor Changes

- Add `Billboard`: a 3D board of three-sided slats that turn to show the next poster. The slats sway by themselves, turn towards the next poster near the pointer, and a press sends a wave across.

## 0.23.0

### Minor Changes

- Add `WordFlock`: words made of tiny birds. Small groups keep taking off and landing, the pointer scares them up, and new words make the whole flock fly over.

## 0.22.0

### Minor Changes

- Add `BadSignal`: words on an old TV with a bad signal. They never quite stand still, the pointer disturbs them, and a press or new words make the picture roll.

## 0.21.0

### Minor Changes

- Add `TextWake`: words that move like water. The pointer pushes letters along, and a press sends out a ring.

## 0.20.0

### Minor Changes

- Add `Dock` and `DockItem`: a small bar of buttons that grows into a panel. The buttons stay in place, so people can go straight from one panel to the next.

## 0.19.0

### Minor Changes

- Add `CardFan` and `FanCard`: a pile of cards that spreads out like a hand of playing cards. It opens by pointer, tap or keyboard, and fits any width.

## 0.18.0

### Minor Changes

- Add `StoryReel` and `StorySlide`: full-height slides that move on by themselves. The timer waits while someone holds a slide, uses a link in it, or looks elsewhere.

## 0.17.0

### Minor Changes

- Add `WavePlayer`: an audio player that draws the shape of the sound, with moments to jump to. `readPeaks` measures a sound once, so long ones don't have to load first.

## 0.16.0

### Minor Changes

- Add `BankCard`: a payment card that leans, turns over and can be frozen. It only shows the last four digits, and they draw its pattern.

## 0.15.0

### Minor Changes

- Add `ScratchOff`: a foil or picture cover that people rub off. It also works with taps, a keyboard and a screen reader.

## 0.14.0

### Minor Changes

- Add `WorldMap`: a world of dots with places, lines between them, and day and night. The whole map is 5 KB, and it needs no JavaScript.

## 0.13.0

### Minor Changes

- Add `Workflow`: steps that depend on each other, with their status and moving lines between them. It works out its own layout, needs no JavaScript, and is a list on narrow pages.

## 0.12.0

### Minor Changes

- Add `BrowserFrame` and `BrowserPage`: a browser window with working links, Back and Forward, and a button that shows the pages at phone width.

## 0.11.0

### Minor Changes

- Add `CodeSteps`: code that changes step by step. What stays the same glides to its new place, and changed lines are marked.

### Patch Changes

- `CodeBlock` keeps its colouring in `code-tokens.ts`, which the CLI adds with it.

## 0.10.0

### Minor Changes

- Add `ShellSession`: a terminal that types out commands and shows what they print, with a button for every step. It takes up its full height from the start, so the page never moves.

## 0.9.0

### Minor Changes

- Add `DotField`: dots that move in hills, rings or a tide behind your content. They fade behind text, move aside for the pointer, and stay still for people who prefer less motion.

## 0.8.0

### Minor Changes

- Add `Chart`: area, line, bar, pie, radar, radial, scatter and heatmap charts in 24 variants, drawn on the server with no library. Drag to compare two points, read it with the arrow keys, or show the numbers as a table. `BarChart` still works, and is now drawn by `Chart`.

- Add `AvatarGroup`, which can count the ones it leaves out, and `AvatarBadge`.

### Patch Changes

- `Avatar` shows the picture over the fallback instead of beside it, and keeps the fallback when the picture can't be loaded. `AvatarImage` moved to `avatar-image.tsx`, which the CLI adds with it.

## 0.7.2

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
