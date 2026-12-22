Going live takes two things: a build, and somewhere to run it.

## Build it

```bash
bun run build
```

This writes a `dist` folder. It holds your finished pages, and a small server for the pages that are made on request.

```tree
dist/
  static/ # Finished pages, images, fonts and scripts
  server.mjs # Runs everything else
  multivrs-build.json # Tells the host which is which
```

## Try it before you publish

The build behaves differently from development in a few ways. Spend a minute on it here, before your visitors do.

```bash
cd dist
PORT=8080 bun server.mjs
```

Open [localhost:8080](http://localhost:8080), and check:

- pages that need fresh data. If they are stuck, they need [`"use bun"`](/docs/getting-started/rendering-modes)
- sign-in and private pages, in a private window
- an address that doesn't exist

## On Multivrs

Push your project to GitHub and connect it to [Multivrs](https://multivrs.space). It runs `bun run build` and starts the result. There is nothing to configure.

## On Vercel

Import your GitHub project at [vercel.com/new](https://vercel.com/new) and deploy. The build notices that it is running on Vercel, and writes the format Vercel expects. To make that format on your own computer:

```bash
bunx swift-rust build --target vercel
```

## On your own server

Copy `dist` to any computer that has Bun, and start it. [Run it on your own server](/docs/guides/single-binary-deploy) has a Dockerfile and a service file to copy.

## Set your keys

Your `.env` file stays on your computer, so enter the same names and values in your host's settings. [Keys and settings](/docs/guides/environment-variables) explains which ones are needed during the build and which while the app runs.

> [!WARNING]
> Names that start with `SWIFT_RUST_PUBLIC_` are written into the build. After you change one, build again.

## Which host is chosen

The first of these that applies decides the format:

1. `--target multivrs` or `--target vercel` in the command.
2. `"target"` in `swift-rust.config.json`.
3. Vercel, when the build runs there.
4. Multivrs, which also suits your own server.
