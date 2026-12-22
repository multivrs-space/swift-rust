"use client";

import { useState } from "react";
import { detectProvider, Video } from "swift-rust";
import { Code } from "../components/highlight";

const YOUTUBE = "https://www.youtube.com/watch?v=rTJzsHwpZko";
const PLAYERS = { html5: "a video file", youtube: "YouTube", vimeo: "Vimeo" };

export default function VideosPage() {
  const [address, setAddress] = useState(YOUTUBE);
  return (
    <div className="tool">
      <header>
        <h1>Video examples</h1>
        <p>
          One component plays your own files, YouTube and Vimeo. It works out which from the
          address.
        </p>
      </header>

      <Video
        src={YOUTUBE}
        width={1120}
        height={630}
        style={{ width: "100%", height: "auto", aspectRatio: "16 / 9" }}
      />
      <Code lang="tsx" code={`<Video src="${YOUTUBE}" width={1120} height={630} />`} />

      <h2>Which player will it use?</h2>
      <input
        className="font-search-input"
        aria-label="Video address"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
      />
      <p>
        This address plays as <strong>{PLAYERS[detectProvider(address)]}</strong>.
      </p>
      <p>
        <a href="/docs/getting-started/videos">How videos work</a>
      </p>
    </div>
  );
}
