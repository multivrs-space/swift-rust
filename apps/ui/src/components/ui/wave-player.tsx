"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface WaveMark {
  /** When it happens, in seconds. */
  at: number;
  /** What happens there. */
  label: string;
}

export interface WavePlayerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The address of the sound. */
  src: string;
  /** What people are listening to. */
  title: string;
  /** A short second line, such as who made it. */
  detail?: string;
  /** Moments to jump to. */
  marks?: WaveMark[];
  /** How loud each part is, from 0 to 1. Without it, the browser reads the file to find out. */
  peaks?: number[];
}

const PITCH = 5;
const SPEEDS = [1, 1.5, 2];
const JUMP = 5;

let current: HTMLAudioElement | null = null;

/** Reads a sound and returns how loud each part is. Save the result and pass it as `peaks`. */
export async function readPeaks(src: string, parts = 160): Promise<number[]> {
  const file = await fetch(src);
  if (!file.ok) throw new Error(`Could not load ${src}`);
  const decoder = new OfflineAudioContext(1, 1, 22_050);
  const sound = await decoder.decodeAudioData(await file.arrayBuffer());
  const wave = sound.getChannelData(0);
  const size = wave.length / parts;
  const loudest = Array.from({ length: parts }, (_, part) => {
    let top = 0;
    for (let at = Math.floor(part * size); at < (part + 1) * size; at++)
      top = Math.max(top, Math.abs(wave[at] ?? 0));
    return top;
  });
  const most = Math.max(...loudest) || 1;
  return loudest.map((value) => Math.round((value / most) * 100) / 100);
}

function clock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function spoken(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  return `${minutes ? `${minutes} min ` : ""}${whole % 60} sec`;
}

/** Fits the peaks to the number of bars there is room for. */
function barsOf(peaks: number[], count: number): string {
  let path = "";
  for (let bar = 0; bar < count; bar++) {
    const from = Math.floor((bar / count) * peaks.length);
    const to = Math.max(from + 1, Math.floor(((bar + 1) / count) * peaks.length));
    const half = Math.max(1, Math.max(...peaks.slice(from, to)) * 46);
    path += `M${bar + 0.5} ${(50 - half).toFixed(1)}V${(50 + half).toFixed(1)}`;
  }
  return path;
}

/** Plays a sound and shows its shape. Click, drag or use the arrow keys to move through it. */
export function WavePlayer({
  src,
  title,
  detail,
  marks = [],
  peaks,
  className,
  ...props
}: WavePlayerProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const audio = React.useRef<HTMLAudioElement>(null);
  const wave = React.useRef<HTMLDivElement>(null);
  const [read, setRead] = React.useState<number[]>();
  const [count, setCount] = React.useState(72);
  const [length, setLength] = React.useState(0);
  const [time, setTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  const [failed, setFailed] = React.useState(false);
  const [pointed, setPointed] = React.useState<number>();
  const shape = peaks ?? read;

  React.useEffect(() => {
    const sound = audio.current;
    if (!sound) return;
    if (sound.error) setFailed(true);
    if (Number.isFinite(sound.duration)) setLength(sound.duration);
    return () => {
      if (current === sound) current = null;
    };
  }, []);

  React.useEffect(() => {
    if (!wave.current) return;
    const watch = new ResizeObserver(([entry]) => {
      if (entry) setCount(Math.max(24, Math.floor(entry.contentRect.width / PITCH)));
    });
    watch.observe(wave.current);
    return () => watch.disconnect();
  }, []);

  React.useEffect(() => {
    if (peaks || !root.current) return;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        readPeaks(src).then(
          (found) => !gone && setRead(found),
          () => !gone && setRead([0.3]),
        );
      },
      { rootMargin: "200px" },
    );
    near.observe(root.current);
    return () => {
      gone = true;
      near.disconnect();
    };
  }, [peaks, src]);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const follow = () => {
      const sound = audio.current;
      if (sound?.duration)
        root.current?.style.setProperty("--played", String(sound.currentTime / sound.duration));
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const moveTo = (seconds: number) => {
    const sound = audio.current;
    if (!sound || !length) return;
    const next = Math.min(length, Math.max(0, seconds));
    sound.currentTime = next;
    setTime(next);
    root.current?.style.setProperty("--played", String(next / length));
  };

  const play = () => {
    audio.current?.play().catch((reason: Error) => {
      if (reason.name === "NotSupportedError") setFailed(true);
    });
  };

  const placeOf = (seconds: number) => `${length ? Math.min(100, (seconds / length) * 100) : 0}%`;

  const bars = (className: string) => (
    <svg
      viewBox={`0 0 ${count} 100`}
      preserveAspectRatio="none"
      className={cn("absolute inset-0 size-full", className)}
      aria-hidden
    >
      <path
        d={barsOf(shape ?? [0], count)}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className={cn(
          "origin-center transition-transform duration-500 ease-out motion-reduce:transition-none",
          !shape && "scale-y-[0.04]",
        )}
      />
    </svg>
  );

  return (
    <div
      ref={root}
      className={cn(
        "ui-card w-full rounded-2xl border border-border bg-card p-5 text-left text-card-foreground",
        className,
      )}
      {...props}
    >
      {/* biome-ignore lint/a11y/useMediaCaption: captions depend on the sound, and marks describe its moments */}
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onDurationChange={(event) => setLength(event.currentTarget.duration)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onPlay={(event) => {
          if (current !== event.currentTarget) current?.pause();
          current = event.currentTarget;
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label={`${playing ? "Pause" : "Play"} ${title}`}
          disabled={failed}
          onClick={() => (playing ? audio.current?.pause() : play())}
          className="ui-solid grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
            {playing ? (
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            ) : (
              <path d="M8 4.8v14.4L19.5 12z" />
            )}
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium leading-6">{title}</p>
          {detail && <p className="truncate text-sm text-muted-foreground">{detail}</p>}
        </div>
        <button
          type="button"
          aria-label={`Speed, ${speed} times`}
          disabled={failed}
          onClick={() => {
            const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] ?? 1;
            if (audio.current) audio.current.playbackRate = next;
            setSpeed(next);
          }}
          className="h-9 min-w-12 cursor-pointer rounded-full px-3 text-sm tabular-nums text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
        >
          {speed}×
        </button>
      </div>

      {failed ? (
        <p role="alert" className="mt-5 text-sm text-red-700 dark:text-red-400">
          This sound can't be played.
        </p>
      ) : (
        <>
          <div
            ref={wave}
            className="relative mt-5 h-16 rounded-md outline-offset-4 outline-ring has-focus-visible:outline-2"
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse" || !length) return;
              const box = event.currentTarget.getBoundingClientRect();
              setPointed(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)));
            }}
            onPointerLeave={() => setPointed(undefined)}
          >
            {bars("text-foreground/25")}
            {bars(
              "text-orange-600 [clip-path:inset(0_calc(100%-var(--played,0)*100%)_0_0)] dark:text-orange-400",
            )}
            {length > 0 &&
              marks.map(({ at, label }) => (
                <span
                  key={`${at} ${label}`}
                  aria-hidden
                  className="absolute -bottom-2 size-1.5 -translate-x-1/2 rounded-full bg-foreground"
                  style={{ left: placeOf(at) }}
                />
              ))}
            <input
              type="range"
              aria-label={`Position in ${title}`}
              aria-valuetext={`${spoken(time)} of ${spoken(length)}`}
              min={0}
              max={length || 1}
              step="any"
              value={time}
              onChange={(event) => moveTo(Number(event.target.value))}
              onKeyDown={(event) => {
                const way = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
                if (!way) return;
                event.preventDefault();
                moveTo((audio.current?.currentTime ?? time) + way * JUMP);
              }}
              className="absolute inset-0 m-0 size-full cursor-pointer touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
            />
            {pointed !== undefined && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 w-px bg-foreground"
                style={{ left: `${pointed * 100}%` }}
              >
                <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded bg-foreground px-1.5 py-0.5 text-xs tabular-nums text-background">
                  {clock(pointed * length)}
                </span>
              </span>
            )}
          </div>
          <div className="mt-4 flex justify-between text-sm tabular-nums text-muted-foreground">
            <span>{clock(time)}</span>
            <span>{length ? clock(length) : "–:––"}</span>
          </div>
          {marks.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {marks.map(({ at, label }, index) => {
                const now = time >= at && time < (marks[index + 1]?.at ?? Number.POSITIVE_INFINITY);
                return (
                  <li key={`${at} ${label}`}>
                    <button
                      type="button"
                      aria-current={now ? "time" : undefined}
                      onClick={() => {
                        moveTo(at);
                        play();
                      }}
                      className={cn(
                        "flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        now && "border-foreground",
                      )}
                    >
                      <span className="tabular-nums text-muted-foreground">{clock(at)}</span>
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
