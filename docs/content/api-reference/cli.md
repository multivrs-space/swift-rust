Your project's `package.json` has short names for the first three commands, so you can write `bun run dev`, `bun run build` and `bun run start`.

## swift-rust dev

Starts the server you use while you write. Pages update when you save.

```bash
bunx swift-rust dev
bunx swift-rust dev --port 4000
```

| Option | What it does |
|---|---|
| `--port` | The port to use. 3210 by default, or `PORT` if it is set. |
| `--hostname` | The network address to listen on. Every one by default, so phones on the same Wi-Fi can open your app. |

## swift-rust build

Makes the version you put online.

```bash
bunx swift-rust build
bunx swift-rust build --target vercel
```

| Option | What it does |
|---|---|
| `--target multivrs` | Writes `dist`, for Multivrs or your own server. This is the default. |
| `--target vercel` | Writes `.vercel/output`, for Vercel. |

## swift-rust start

Runs what `swift-rust build` made in `dist`.

```bash
bunx swift-rust start
bunx swift-rust start --port 4000
```

| Option | What it does |
|---|---|
| `--port` | The port to use. 8080 by default, or `PORT` if it is set. |

On a server that only has the `dist` folder, run the file in it instead:

```bash
PORT=8080 bun server.mjs
```

## create-swift-rust

Makes a new project. Without options, it asks you.

```bash
bun create swift-rust@latest my-app
```

| Option | What it does |
|---|---|
| `--full`, `--minimal` | Which starter to use. |
| `--ts`, `--js` | TypeScript or JavaScript. |
| `--tailwind`, `--no-tailwind` | With or without Tailwind CSS. |
| `--swift-rust-ui`, `--shadcn`, `--no-ui` | Which components to include. |
| `--src-dir`, `--no-src-dir` | `src/app` or `app`. |
| `--biome`, `--eslint` | Which tool finds mistakes. |
| `--import-alias` | The short name for your own files. `@/*` by default. |
| `--install`, `--no-install` | Whether to install the packages. |
| `--yes` | Accepts the default for anything you didn't choose. |

## @swift-rust/ui

Copies components into your project.

```bash
bunx @swift-rust/ui init
bunx @swift-rust/ui list
bunx @swift-rust/ui add button card
bunx @swift-rust/ui add --all
```

The [swift-rust ui docs](https://ui.multivrs.space/docs/cli) list its options.
