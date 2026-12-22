"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const COLORS = ["#e4572e", "#2a9d8f", "#f2b134", "#4b6cb7", "#a8577e", "#6b8f3c"];
/** The size of a wound reel, empty and full. */
const EMPTY = 19;
const FULL = 52;
const TEETH = [0, 60, 120, 180, 240, 300];

export interface Tape {
  title: string;
  /** The address of the sound. */
  src: string;
  /** Who made it, or a few small words. */
  by?: string;
  /** The color of the cassette. */
  color?: string;
}

export interface TapeShelfProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "onChange"> {
  /** What the tapes are, for screen readers. */
  label: string;
  /** The tapes, from left to right. */
  tapes: Tape[];
  /** Runs when another tape goes into the player. */
  onTape?: (index: number) => void;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const paint = (tape: Tape, index: number) => tape.color ?? COLORS[index % COLORS.length];

/** A box of cassettes and a player. A tape flies out of the box into the player, and its reels wind while it plays. */
export function TapeShelf({ label, tapes, onTape, className, ...props }: TapeShelfProps) {
  const root = React.useRef<HTMLElement>(null);
  const audio = React.useRef<HTMLAudioElement>(null);
  const box = React.useRef<HTMLUListElement>(null);
  const loaded = React.useRef<HTMLDivElement>(null);
  const leaving = React.useRef<HTMLDivElement>(null);
  const slider = React.useRef<HTMLInputElement>(null);
  const counter = React.useRef<HTMLSpanElement>(null);
  const wanted = React.useRef(false);
  const pointer = React.useRef<number | undefined>(undefined);
  const [at, setAt] = React.useState(0);
  const [before, setBefore] = React.useState<number>();
  const [playing, setPlaying] = React.useState(false);
  const [length, setLength] = React.useState(0);
  const [failed, setFailed] = React.useState(false);

  const start = React.useCallback(() => {
    const sound = audio.current;
    if (!sound) return;
    wanted.current = true;
    sound.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      wanted.current = false;
      setPlaying(false);
      if (error instanceof DOMException && error.name === "NotSupportedError") setFailed(true);
    });
  }, []);

  const toggle = () => {
    if (audio.current?.paused) start();
    else {
      wanted.current = false;
      audio.current?.pause();
    }
  };

  const load = (index: number) => {
    if (index === at) return toggle();
    setBefore(at);
    setAt(index);
    setLength(0);
    setFailed(false);
    onTape?.(index);
  };

  const step = (way: number) => {
    const next = (at + way + tapes.length) % tapes.length;
    if (next !== at) load(next);
  };

  React.useLayoutEffect(() => {
    if (before === undefined) return;
    const sound = audio.current;
    if (sound && Number.isFinite(sound.duration)) setLength(sound.duration);
    if (wanted.current) start();
    const deck = loaded.current;
    const spines = box.current?.children;
    const from = spines?.[at]?.getBoundingClientRect();
    const back = spines?.[before]?.getBoundingClientRect();
    if (!deck || !from || !back) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const place = deck.getBoundingClientRect();
    const slot = (spine: DOMRect) => {
      const x = spine.left + spine.width / 2 - place.left - place.width / 2;
      const y = spine.top + spine.height / 2 - place.top - place.height / 2;
      return {
        away: `translate(${x}px, ${y}px) rotate(-90deg) scale(${spine.height / place.width}, ${spine.width / place.height})`,
        above: `translate(${x * 0.8}px, ${y * 0.35}px) rotate(-62deg) scale(0.72)`,
      };
    };
    const come = slot(from);
    const leave = slot(back);
    const running = [
      deck.animate(
        [
          { transform: come.away, easing: "cubic-bezier(0.3,0,0.4,1)" },
          { transform: come.above, offset: 0.45, easing: "cubic-bezier(0.4,0,0.3,1)" },
          { transform: "translate(0, -14px) scale(1.04)", offset: 0.85, easing: "ease-in" },
          { transform: "none" },
        ],
        { duration: 900, delay: 90, fill: "backwards" },
      ),
      leaving.current?.animate(
        [
          { transform: "none", opacity: 1, easing: "ease-out" },
          { transform: "translate(0, -18px) scale(1.03)", opacity: 1, offset: 0.2 },
          { transform: leave.above, opacity: 1, offset: 0.6 },
          { transform: leave.away, opacity: 1 },
        ],
        { duration: 700, easing: "ease-in-out" },
      ),
    ];
    return () => {
      for (const animation of running) animation?.cancel();
    };
  }, [at, before, start]);

  React.useEffect(() => {
    const area = root.current;
    const sound = audio.current;
    const row = box.current;
    if (!area || !sound || !row) return;
    if (Number.isFinite(sound.duration)) setLength(sound.duration);
    if (sound.error) setFailed(true);

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const lifts: number[] = [];
    let shown = 0;
    let last = 0;
    let time = 0;
    let frame = 0;
    let visible = false;

    const wind = () => {
      const whole = Number.isFinite(sound.duration) ? sound.duration : 0;
      const part = whole ? Math.min(1, shown / whole) : 0;
      const across = FULL * FULL - EMPTY * EMPTY;
      const full = Math.sqrt(FULL * FULL - across * part);
      const taken = Math.sqrt(EMPTY * EMPTY + across * part);
      const turns = (whole * 150) / (FULL - EMPTY);
      const deck = loaded.current;
      if (deck) {
        const [left, right] = deck.querySelectorAll("[data-pack]");
        const [first, second] = deck.querySelectorAll("[data-hub]");
        left?.setAttribute("r", full.toFixed(2));
        right?.setAttribute("r", taken.toFixed(2));
        if (!calm.matches) {
          first?.setAttribute("transform", `rotate(${((full - FULL) * turns).toFixed(1)})`);
          second?.setAttribute("transform", `rotate(${((EMPTY - taken) * turns).toFixed(1)})`);
        }
      }
      if (slider.current) {
        slider.current.value = String(sound.currentTime);
        slider.current.setAttribute(
          "aria-valuetext",
          `${clock(sound.currentTime)} of ${clock(whole)}`,
        );
        slider.current.style.setProperty("--part", `${part * 100}%`);
      }
      const digits = counter.current?.children ?? [];
      [...digits].forEach((digit, index) => {
        const size = 10 ** (digits.length - 1 - index);
        const value = shown / size;
        const rest = (shown % size) / size;
        const rolled = size === 1 ? value % 1 : Math.max(0, rest * size - (size - 1));
        const turned = (Math.floor(value) % 10) + (calm.matches ? 0 : Math.max(0, rolled * 4 - 3));
        const strip = digit.firstElementChild;
        if (strip instanceof HTMLElement) strip.style.transform = `translateY(${-turned * 1.5}em)`;
      });
    };

    const lift = (passed: number) => {
      const spines = [...row.children];
      const edge = row.getBoundingClientRect().left;
      spines.forEach((spine, index) => {
        if (!(spine instanceof HTMLElement)) return;
        let aim = 0;
        if (pointer.current !== undefined) {
          const middle = edge + spine.offsetLeft + spine.offsetWidth / 2;
          const far = Math.abs(pointer.current - middle) / spine.offsetWidth;
          aim = 34 * Math.max(0, 1 - far / 2.4) ** 2;
        } else if (!calm.matches) {
          aim = 9 * Math.max(0, Math.sin(time * 1.5 - index * 0.7)) ** 3;
        }
        if (spine.querySelector(":focus-visible")) aim = 34;
        const now = lifts[index] ?? 0;
        const next = calm.matches ? aim : now + (aim - now) * (1 - Math.exp(-passed * 14));
        lifts[index] = next;
        spine.style.setProperty("--lift", `${-next.toFixed(2)}px`);
      });
    };

    const draw = (now: number) => {
      const passed = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += passed;
      const gap = sound.currentTime - shown;
      shown =
        calm.matches || Math.abs(gap) < 0.02
          ? sound.currentTime
          : shown + gap * (1 - Math.exp(-passed * 12));
      wind();
      lift(passed);
      frame = visible ? requestAnimationFrame(draw) : 0;
    };
    const run = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      run();
    });
    sight.observe(area);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      sight.disconnect();
    };
  }, []);

  const tape = tapes[at];
  const old = before === undefined ? undefined : tapes[before];
  if (!tape) return null;
  const button =
    "grid size-10 place-items-center rounded-full outline-offset-2 outline-ring transition-colors focus-visible:outline-2";

  return (
    <section
      ref={root}
      aria-label={label}
      className={cn("@container w-full text-left", className)}
      {...props}
    >
      {/* biome-ignore lint/a11y/useMediaCaption: the sounds are music, given by the page */}
      <audio
        ref={audio}
        src={tape.src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onError={() => {
          setFailed(true);
          setPlaying(false);
          wanted.current = false;
        }}
        onEnded={() => {
          if (at < tapes.length - 1) {
            wanted.current = true;
            step(1);
          } else wanted.current = false;
        }}
      />
      <div className="relative z-10 flex flex-col items-center gap-6 @xl:flex-row @xl:gap-8">
        <div className="relative w-full max-w-72 shrink-0 @xl:w-72">
          <div
            aria-hidden
            className="absolute -inset-2 rounded-2xl bg-neutral-950 shadow-[inset_0_2px_14px_rgb(0_0_0/0.9),0_1px_0_rgb(255_255_255/0.08)]"
          />
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            className="relative block w-full"
            onClick={toggle}
          >
            <span ref={loaded} key={at} className="relative z-10 block">
              <Cassette tape={tape} color={paint(tape, at)} />
            </span>
            {old && before !== undefined && (
              <span
                ref={leaving}
                key={`old ${before} ${at}`}
                className="pointer-events-none absolute inset-0 block opacity-0"
              >
                <Cassette tape={old} color={paint(old, before)} />
              </span>
            )}
          </button>
        </div>

        <div className="w-full min-w-0 max-w-72 @xl:max-w-none @xl:flex-1">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0" aria-live="polite">
              <p className="truncate text-xl font-semibold tracking-tight">{tape.title}</p>
              <p className="truncate text-sm text-muted-foreground">
                {failed ? "This tape can't be played." : tape.by}
              </p>
            </div>
            <span
              ref={counter}
              aria-hidden
              className="flex shrink-0 gap-px overflow-hidden rounded-md bg-neutral-950 p-0.5 font-mono text-sm text-neutral-100"
            >
              {["hundreds", "tens", "ones"].map((digit) => (
                <span
                  key={digit}
                  className="h-[1.5em] w-[1.35em] overflow-hidden rounded-[3px] bg-linear-to-b from-neutral-950 via-neutral-700 to-neutral-950 text-center leading-[1.5em]"
                >
                  <span className="block whitespace-pre-line">
                    {"0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0"}
                  </span>
                </span>
              ))}
            </span>
          </div>
          <input
            ref={slider}
            type="range"
            aria-label="Position in the tape"
            min={0}
            max={length || 1}
            step={0.1}
            defaultValue={0}
            disabled={!length}
            className="mt-5 block h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(90deg,var(--color-foreground)_var(--part,0%),var(--color-muted)_var(--part,0%))] outline-offset-4 outline-ring focus-visible:outline-2 disabled:cursor-default [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground"
            onChange={(event) => {
              if (audio.current) audio.current.currentTime = Number(event.target.value);
            }}
          />
          <div className="mt-4 flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous tape"
              className={cn(
                button,
                "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
              onClick={() => step(-1)}
            >
              <Icon path="M18 6v12l-8-6zM7 6v12" />
            </button>
            <button
              type="button"
              aria-label={playing ? "Pause" : "Play"}
              className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/85")}
              onClick={toggle}
            >
              <Icon path={playing ? "M9 6.5v11M15 6.5v11" : "M9 6v12l9-6z"} />
            </button>
            <button
              type="button"
              aria-label="Next tape"
              className={cn(
                button,
                "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
              onClick={() => step(1)}
            >
              <Icon path="M6 6v12l8-6zM17 6v12" />
            </button>
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">
              {length ? clock(length) : ""}
            </span>
          </div>
        </div>
      </div>

      <div className="relative mt-6 flex justify-center pt-8">
        <div className="relative px-3">
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-32 rounded-lg bg-neutral-950 shadow-[inset_0_6px_18px_rgb(0_0_0/0.9)]"
          />
          <ul
            ref={box}
            aria-label="Tapes"
            className="relative flex h-44 justify-center"
            style={
              {
                "--spine": `min(38px, calc((100cqw - 24px) / ${tapes.length}))`,
              } as React.CSSProperties
            }
            onPointerMove={(event) => {
              if (event.pointerType === "mouse") pointer.current = event.clientX;
            }}
            onPointerLeave={() => {
              pointer.current = undefined;
            }}
          >
            {tapes.map((item, index) => (
              <li
                key={`${item.src} ${item.title}`}
                className="relative h-full w-(--spine) shrink-0"
              >
                <button
                  type="button"
                  aria-label={item.by ? `${item.title}, ${item.by}` : item.title}
                  aria-current={index === at || undefined}
                  className={cn(
                    "absolute inset-x-px inset-y-0 translate-y-(--lift) rounded-[4px] p-[3px] pb-0 shadow-[inset_1px_0_0_rgb(255_255_255/0.3),inset_-2px_0_3px_rgb(0_0_0/0.35)] outline-offset-2 outline-ring focus-visible:outline-2",
                    index === at
                      ? "opacity-0 focus-visible:opacity-100"
                      : index === before && "transition-opacity delay-[660ms] duration-0",
                  )}
                  style={{ background: paint(item, index) }}
                  onClick={() => {
                    wanted.current = true;
                    load(index);
                  }}
                >
                  <span className="flex h-30 items-center justify-center overflow-hidden rounded-[2px] bg-[#f4eee1] text-neutral-900">
                    <span className="max-h-full truncate py-2 text-xs font-semibold [writing-mode:vertical-rl]">
                      {item.title}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-1.5 bottom-0 h-10 rounded-lg border border-border bg-card shadow-[0_-6px_12px_rgb(0_0_0/0.35),0_10px_20px_-8px_rgb(0_0_0/0.4)]"
          />
        </div>
      </div>
    </section>
  );
}

function Cassette({ tape, color }: { tape: Tape; color: string | undefined }) {
  const id = React.useId();
  return (
    <span className="relative block aspect-300/190 w-full">
      <svg aria-hidden="true" viewBox="0 0 300 190" className="absolute inset-0 size-full">
        <defs>
          <clipPath id={`${id}window`}>
            <rect x="82" y="76" width="136" height="48" rx="6" />
          </clipPath>
          <linearGradient id={`${id}shine`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <rect width="300" height="190" rx="12" fill={color} />
        <rect width="300" height="190" rx="12" fill={`url(#${id}shine)`} />
        <path d="M58 190 68 152H232L242 190Z" fill="#000" opacity="0.22" />
        <rect x="18" y="16" width="264" height="126" rx="7" fill="#f4eee1" />
        <path d="M18 84H282V98H18Z" fill={color} />
        <path d="M18 104H282V110H18Z" fill={color} opacity="0.6" />
        <path d="M18 116H282V119H18Z" fill={color} opacity="0.35" />
        <path d="M34 60H266" stroke="#000" strokeOpacity="0.2" />
        <rect x="46" y="70" width="208" height="60" rx="30" fill="#1b1a1c" />
        <rect x="82" y="76" width="136" height="48" rx="6" fill="#3a383d" />
        <g clipPath={`url(#${id}window)`}>
          <circle data-pack="" cx="92" cy="100" r={FULL} fill="#241a16" stroke="#4a3529" />
          <circle data-pack="" cx="208" cy="100" r={EMPTY} fill="#241a16" stroke="#4a3529" />
          <path d="M100 76 126 76 100 124 74 124Z" fill="#fff" opacity="0.07" />
        </g>
        {[92, 208].map((x) => (
          <g key={x} transform={`translate(${x} 100)`}>
            <circle r="16" fill="#f1efe9" />
            <g data-hub="">
              <circle r="10" fill="#1b1a1c" />
              {TEETH.map((angle) => (
                <rect
                  key={angle}
                  x="-1.8"
                  y="-11"
                  width="3.6"
                  height="5.5"
                  fill="#f1efe9"
                  transform={`rotate(${angle})`}
                />
              ))}
            </g>
          </g>
        ))}
        {[
          [10, 10],
          [290, 10],
          [10, 180],
          [290, 180],
          [150, 172],
        ].map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r="3" fill="#000" opacity="0.35" />
        ))}
        <circle cx="104" cy="174" r="5" fill="#000" opacity="0.4" />
        <circle cx="196" cy="174" r="5" fill="#000" opacity="0.4" />
      </svg>
      <span className="absolute inset-x-[11%] top-[11%] flex h-[20%] items-end justify-between gap-3 text-neutral-900">
        <span className="truncate text-[0.95rem] font-semibold leading-tight">{tape.title}</span>
        <span className="shrink-0 text-[0.65rem] font-bold leading-tight opacity-60">A</span>
      </span>
    </span>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
