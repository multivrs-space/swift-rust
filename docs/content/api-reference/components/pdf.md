Shows a PDF inside a page. It draws in the browser, so use it in a client component. [Show and make PDFs](/docs/getting-started/pdfs) has the setup, including a version that you must fix in `package.json`.

```tsx components/manual.tsx
"use client";

import { Pdf } from "swift-rust/pdf";

export function Manual() {
  return <Pdf src="/manual.pdf" height={800} initialPage={2} />;
}
```

## Options

| Prop | Type | Default | What it does |
|---|---|---|---|
| `src` | `string` or `{ url, data }` | Required | An address, or the bytes of a file you already have. |
| `width` | `number` or `string` | `"100%"` | The width of the viewer. |
| `height` | `number` or `string` | `720` | The height of the viewer. |
| `initialPage` | `number` | `1` | The page to open first. |
| `initialScale` | `number`, `"fit-width"`, `"fit-page"` | `"fit-width"` | How large to draw it. |
| `showControls` | `boolean` | `true` | Shows the page and zoom buttons. |
| `showPageNumbers` | `boolean` | `true` | Shows the page number box. |
| `renderTextLayer` | `boolean` | `false` | Lets people select text. Uses more memory. |
| `workerSrc` | `string` | A public CDN | Where to load the PDF.js worker from. |
| `loading` | content | A message | Shown while the file loads. |
| `fallback` | content | A download link | Shown before the viewer has started. |
| `errorFallback` | content or function | A message | Shown if it fails. |

It can call `onLoad` with the number of pages, `onPageChange` with the page, and `onError`.

## Keyboard

| Key | What it does |
|---|---|
| Left, Page Up | Previous page |
| Right, Page Down, Space | Next page |
| Home, End | First and last page |
| `+`, `-` | Zoom |

## Errors

| Code | What happened |
|---|---|
| [SR0152](/docs/SR0152) | The file couldn't be loaded, or isn't a PDF. |
| [SR0153](/docs/SR0153) | A page couldn't be drawn. |

## Serve the worker yourself

By default, the viewer loads part of PDF.js from a public CDN. To keep everything on your own site, copy the file into `public` and give its address.

```bash
cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs public/
```

```tsx
<Pdf src="/manual.pdf" workerSrc="/pdf.worker.min.mjs" />
```
