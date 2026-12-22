Give `Video` an address. It recognises what kind it is, and picks the right player.

```tsx app/page.tsx
import { Video } from "swift-rust";

export default function HomePage() {
  return (
    <Video src="/videos/tour.mp4" poster="/videos/tour.jpg" width={1280} height={720} controls />
  );
}
```

`poster` is the picture shown before it plays. `width` and `height` keep the space, so that the page doesn't jump.

## YouTube and Vimeo

Paste the address from the browser. Shorts and share links work too.

```tsx
<Video src="https://www.youtube.com/watch?v=rTJzsHwpZko" width={1280} height={720} />
<Video src="https://vimeo.com/76979871" width={1280} height={720} />
```

YouTube videos use its privacy-enhanced address, which sets fewer cookies. [Try your own link](/videos).

## Offer two formats

The browser plays the first one it understands. Put the smaller, newer format first.

```tsx
<Video
  src={[
    { src: "/videos/tour.webm", type: "video/webm" },
    { src: "/videos/tour.mp4", type: "video/mp4" },
  ]}
  poster="/videos/tour.jpg"
  controls
/>
```

## Captions

Many people watch without sound, and some can't hear it. A caption file is plain text with times in it.

```text public/captions/tour.vtt
WEBVTT

00:00.000 --> 00:03.500
Welcome to Tide Books.

00:03.500 --> 00:07.000
We are two minutes from the harbour.
```

```tsx
<Video
  src="/videos/tour.mp4"
  captions={[
    { src: "/captions/tour.vtt", lang: "en", label: "English", default: true },
    { src: "/captions/tour.fr.vtt", lang: "fr", label: "Français" },
  ]}
  controls
/>
```

## Open it large

With `lightbox`, the page shows the poster, and pressing it opens the video over the page.

```tsx
<Video
  src="/videos/tour.mp4"
  poster="/videos/tour.jpg"
  width={640}
  height={360}
  lightbox
  lightboxTitle="A tour of the shop"
/>
```

## Behind other content

`BackgroundVideo` plays silently, again and again, with your content on top. The overlay darkens it so that words stay readable.

```tsx app/page.tsx
import { BackgroundVideo } from "swift-rust";

export default function HomePage() {
  return (
    <BackgroundVideo src="/videos/waves.mp4" poster="/videos/waves.jpg" overlay>
      <h1>Books by the sea</h1>
    </BackgroundVideo>
  );
}
```

Keep the file short and small, under about 2 MB. Everyone downloads it, whether they look at it or not.

## If it can't play

`errorFallback` is shown instead of the built-in message.

```tsx components/tour.tsx
"use client";

import { Video } from "swift-rust";

export function Tour() {
  return (
    <Video
      src="/videos/tour.mp4"
      controls
      errorFallback={<a href="/videos/tour.mp4">Download the video</a>}
    />
  );
}
```

The [Video reference](/docs/api-reference/components/video) has every option and error.
