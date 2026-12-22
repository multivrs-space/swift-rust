You don't need any of this to deploy. It helps if you write your own setup, or wonder what a file is for.

## The dist folder

```tree
dist/
  server.mjs # Everything that runs on request, in one file
  multivrs-build.json # A list of addresses, for the host
  static/ # Can be served by any web server
    index.html # The home page
    404.html
    about/
      index.html # `/about`
    _swift-rust/ # Scripts and fonts
```

`server.mjs` contains your code and every package it uses. The computer that runs it needs Bun, and nothing else.

## How a request is answered

1. If the address is in `static`, that file is sent.
2. If not, `server.mjs` runs your page, route or action.
3. If nothing matches, `404.html` is sent.

`server.mjs` does all three by itself. If you put a faster web server in front, let it serve `static` and pass on the rest.

## The list of addresses

```json multivrs-build.json
{
  "framework": "swift-rust",
  "binary": "server.mjs",
  "staticDir": "static",
  "routes": [
    { "src": "/about/?", "renderMode": "wasm" },
    { "src": "/books/[^/]+/?", "renderMode": "ssr", "runtime": "bun" }
  ]
}
```

| Field | What it means |
|---|---|
| `src` | A pattern that the whole address has to match. |
| `renderMode: "wasm"` | A finished file in `static`. |
| `renderMode: "ssr"` | Made on request by `server.mjs`. |

## Which files can be kept

Files in `_swift-rust` have a different name whenever they change, so browsers may keep them for a year. HTML files should be checked each time.

## With `--target vercel`

The build writes `.vercel/output` in Vercel's own format. Finished pages go to its network, and pages made on request become functions.
