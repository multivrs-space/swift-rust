"use client";

import { useRef } from "react";
import { RecordFan } from "@/components/ui/record-fan";

const SONGS = [
  {
    title: "Harbour Morning",
    artist: "Round Towers",
    src: "/images/towers.jpg",
    sound: "/sounds/harbour-morning.mp3",
  },
  {
    title: "Night Bus",
    artist: "Second Player",
    src: "/images/collage.jpg",
    sound: "/sounds/night-bus.mp3",
  },
  {
    title: "Paper Boats",
    artist: "Deep Breath",
    src: "/images/portrait.jpg",
    sound: "/sounds/paper-boats.mp3",
  },
  {
    title: "Corner Shop",
    artist: "Soft Corners",
    src: "/images/cube.jpg",
    sound: "/sounds/corner-shop.mp3",
  },
  {
    title: "Slow Tide",
    artist: "Two Masts",
    src: "/images/spire.jpg",
    sound: "/sounds/slow-tide.mp3",
  },
  {
    title: "Roof Garden",
    artist: "Third Floor",
    src: "/images/balconies.jpg",
    sound: "/sounds/roof-garden.mp3",
  },
];

/** With sound: `onPlay` tells you when a record starts and stops, so you can play the song. With `every={0}` the covers only move when someone moves them. */
export function WithSound() {
  const player = useRef<HTMLAudioElement>(null);

  function play(index: number, playing: boolean) {
    const song = SONGS[index];
    if (!player.current || !song) return;
    if (!playing) return player.current.pause();
    player.current.src = song.sound;
    player.current.play();
  }

  return (
    <>
      <RecordFan label="Songs" items={SONGS} every={0} visible={2} vinyl="#7c2d12" onPlay={play} />
      {/* biome-ignore lint/a11y/useMediaCaption: music without words */}
      <audio ref={player} loop />
    </>
  );
}

/** Covers only, with links: Turn off `record` for books, films or places. The middle cover then opens its `href`. */
export function CoversOnlyWithLinks() {
  return (
    <RecordFan
      label="City guides"
      record={false}
      loop={false}
      every={0}
      tilt={0}
      turn={38}
      size={240}
      items={[
        { title: "Copenhagen", artist: "12 places", src: "/images/towers.jpg", href: "#examples" },
        {
          title: "Chicago",
          artist: "20 places",
          src: "/images/skyscrapers.jpg",
          href: "#examples",
        },
        {
          title: "Rotterdam",
          artist: "9 places",
          src: "/images/round-tower.jpg",
          href: "#examples",
        },
        { title: "Berlin", artist: "14 places", src: "/images/spire.jpg", href: "#examples" },
        { title: "Porto", artist: "7 places", src: "/images/balconies.jpg", href: "#examples" },
      ]}
    />
  );
}
