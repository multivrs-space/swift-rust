There are three components: `Video`, `BackgroundVideo` and `VideoLightbox`. [Show videos](/docs/getting-started/videos) has examples of each.

```tsx
import { Video } from "swift-rust";

<Video src="/videos/tour.mp4" poster="/videos/tour.jpg" width={1280} height={720} controls />;
```

## Video

| Prop | Type | What it does |
|---|---|---|
| `src` | `string` or a list | An address, or several `{ src, type }` to choose from. Required. |
| `poster` | `string` | The picture shown before it plays. |
| `width`, `height` | `number` or `string` | The size, in pixels or any CSS length. |
| `aspectRatio` | `string` | The shape, such as `"16 / 9"`. |
| `controls` | `boolean` | Shows the play button and timeline. On by default. |
| `autoPlay` | `boolean` | Starts by itself. Browsers only allow it with `muted`. |
| `muted` | `boolean` | No sound. |
| `loop` | `boolean` | Starts again at the end. |
| `playsInline` | `boolean` | Stays in the page on iPhones. |
| `preload` | `"none"`, `"metadata"`, `"auto"` | How much to load before it plays. `"metadata"` by default. |
| `captions` | `string` or a list | One `.vtt` file, or several `{ src, lang, label, default }`. |
| `lightbox` | `boolean` | Opens over the page. |
| `lightboxTitle` | `string` | The title when it is open. |
| `provider` | `"html5"`, `"youtube"`, `"vimeo"` | Chosen from the address, if you leave it out. |
| `youtubeId`, `vimeoId` | `string` | The video's code, in place of an address. |
| `errorFallback` | content or function | Shown if it can't play. |
| `loadingFallback` | content | Shown while it loads. |

It can call `onLoadStart`, `onLoadedData`, `onCanPlay`, `onWaiting` and `onError`. Those need a client component.

## BackgroundVideo

Fills its box, plays without sound, and starts again at the end. Your content goes on top.

| Prop | Type | What it does |
|---|---|---|
| `src` | `string` or a list | The same as above. Required. |
| `poster` | `string` | Shown until it plays. |
| `overlay` | `boolean` or `string` | Darkens it, or covers it with a colour. |
| `overlayOpacity` | `number` | From 0 to 1. |
| `startTime`, `endTime` | `number` | Plays only this part, in seconds. |
| `contentClassName` | `string` | A class for the content on top. |

## VideoLightbox

Opens a video from anything you like, such as a picture or a button.

```tsx
<VideoLightbox trigger={<span>Watch the tour</span>} src="/videos/tour.mp4" title="A tour" />
```

## Errors

`onError` gets a `VideoError`, with a `code` and a `kind`.

| Code | Kind | What happened |
|---|---|---|
| [SR0154](/docs/SR0154) | `media` | Playing was stopped. |
| [SR0154](/docs/SR0154) | `network` | The file didn't arrive. |
| [SR0154](/docs/SR0154) | `decode` | The file is damaged. |
| [SR0154](/docs/SR0154) | `src-not-supported` | The browser can't play this format, or the file is missing. |
| [SR0155](/docs/SR0155) | `invalid-id` | There is no video code in the YouTube or Vimeo address. |

## Functions

```ts
import { detectProvider, getYouTubeId, isVimeoUrl, isYouTubeUrl } from "swift-rust";

detectProvider("https://youtu.be/rTJzsHwpZko"); // "youtube"
getYouTubeId("https://youtu.be/rTJzsHwpZko"); // "rTJzsHwpZko"
isVimeoUrl("https://vimeo.com/76979871"); // true
```

`getVimeoId`, `getYouTubeEmbedUrl` and `getVimeoEmbedUrl` do the same for Vimeo, and build the address to embed.
