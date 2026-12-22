The tag can point to a file, or hold a few lines of code. [Add analytics and other scripts](/docs/guides/scripts) shows where to put it.

```tsx
import { Script } from "swift-rust";

<Script src="https://stats.example.com/script.js" defer />;
```

## Options

| Prop | Type | What it does |
|---|---|---|
| `src` | `string` | The file to load. |
| `children` | `string` | Code to run, in place of `src`. |
| `id` | `string` | A name for the tag. |
| `defer` | `boolean` | Runs after the page has been read. Usually what you want. |
| `async` | `boolean` | Runs as soon as it arrives, in any order. |

Everything else, such as `data-site` and `crossOrigin`, goes to the tag.

## A few lines

```tsx
<Script id="stats">{`window.stats = window.stats || [];`}</Script>
```

## strategy

Decides when the script runs.

| Value | It runs |
|---|---|
| `"afterInteractive"` | After the page has been read. This is the default, and the same as `defer`. |
| `"beforeInteractive"` | At once, where the tag is. The page waits for it, so keep it for the rare script that must come first. |
| `"lazyOnload"` | After everything on the page has loaded, pictures included. Good for chat boxes. |

```tsx
<Script src="https://chat.example.com/widget.js" strategy="lazyOnload" />
```

Code written between the tags runs where it is, except with `"lazyOnload"`.
