"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface Slide {
  id: string;
  label: string;
  seconds: number;
}

interface ReelValue {
  current: string | undefined;
  register: (slide: Slide) => () => void;
}

const ReelContext = React.createContext<ReelValue | null>(null);

export interface StoryReelProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** What the story is about. It names the reel for screen readers. */
  label: string;
  /** What to show at the top, such as an avatar and a name. */
  heading?: React.ReactNode;
  /** Starts by itself when it comes into view. */
  autoPlay?: boolean;
  /** Called when the last slide has finished. */
  onEnd?: () => void;
}

const TAP = 250;
const SWIPE = 40;
const CONTROLS = "a, button, input, select, textarea, label, summary";

/** Slides that move on by themselves, and wait whenever someone wants to look longer. */
export function StoryReel({
  label,
  heading,
  autoPlay = true,
  onEnd,
  className,
  children,
  ...props
}: StoryReelProps) {
  const root = React.useRef<HTMLElement>(null);
  const bars = React.useRef<HTMLOListElement>(null);
  const timer = React.useRef<Animation | null>(null);
  const press = React.useRef<{ x: number; when: number } | null>(null);
  const [slides, setSlides] = React.useState<Slide[]>([]);
  const [at, setAt] = React.useState(0);
  const [round, setRound] = React.useState(0);
  const [wanted, setWanted] = React.useState(autoPlay);
  const [ended, setEnded] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [reading, setReading] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [away, setAway] = React.useState(false);

  const slide = slides[at];
  const running = wanted && visible && !ended && !held && !reading && !away;

  const register = React.useCallback((added: Slide) => {
    setSlides((all) => [...all, added]);
    return () => setSlides((all) => all.filter(({ id }) => id !== added.id));
  }, []);

  const goTo = (next: number) => {
    if (next >= slides.length) {
      if (!ended) timer.current?.finish();
      return;
    }
    setEnded(false);
    setAt(Math.max(0, next));
    setRound((before) => before + 1);
  };

  const finish = () => {
    if (at < slides.length - 1) {
      goTo(at + 1);
      return;
    }
    setEnded(true);
    onEnd?.();
  };
  const latest = React.useRef(finish);
  latest.current = finish;

  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setWanted(false);
    const look = () => setAway(document.hidden);
    document.addEventListener("visibilitychange", look);
    const watcher = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { threshold: 0.5 },
    );
    if (root.current) watcher.observe(root.current);
    return () => {
      document.removeEventListener("visibilitychange", look);
      watcher.disconnect();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new round starts the same slide again
  React.useEffect(() => {
    const bar = bars.current?.children[at]?.querySelector("[data-fill]");
    if (!bar || !slide) return;
    const count = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: slide.seconds * 1000,
      fill: "forwards",
    });
    count.pause();
    count.onfinish = () => latest.current();
    timer.current = count;
    return () => {
      count.onfinish = null;
      count.cancel();
    };
  }, [at, round, slide?.id, slide?.seconds]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new slide has a new timer to start
  React.useEffect(() => {
    if (running) timer.current?.play();
    else if (!ended) timer.current?.pause();
  }, [running, ended, at, round, slide?.id]);

  const toggle = () => {
    if (ended) {
      setWanted(true);
      goTo(0);
    } else setWanted(!wanted);
  };

  const value = React.useMemo(() => ({ current: slide?.id, register }), [slide?.id, register]);
  const playing = wanted && !ended;

  return (
    <section
      ref={root}
      aria-label={label}
      aria-roledescription="story"
      className={cn(
        "relative isolate aspect-9/16 w-full max-w-xs overflow-hidden rounded-(--d-radius-card,1.5rem) bg-neutral-950 text-left font-(family-name:--d-font) text-white [border:var(--d-border,0px)_solid_var(--d-card-line,transparent)] [box-shadow:var(--d-card-shadow,none)]",
        className,
      )}
      onKeyDown={(event) => {
        const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!way || (event.target as Element).closest("input, textarea, select")) return;
        event.preventDefault();
        goTo(at + way);
      }}
      {...props}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the lines and the arrow keys do the same */}
      <div
        className="absolute inset-0 cursor-pointer touch-pan-y select-none [-webkit-touch-callout:none]"
        onFocus={(event) => setReading(event.target.matches(":focus-visible"))}
        onBlur={() => setReading(false)}
        onPointerDown={(event) => {
          if (event.button !== 0 || (event.target as Element).closest(CONTROLS)) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          press.current = { x: event.clientX, when: event.timeStamp };
          setHeld(true);
        }}
        onPointerUp={(event) => {
          const from = press.current;
          press.current = null;
          setHeld(false);
          if (!from) return;
          const box = event.currentTarget.getBoundingClientRect();
          const moved = event.clientX - from.x;
          if (Math.abs(moved) > SWIPE) goTo(at + (moved < 0 ? 1 : -1));
          else if (event.timeStamp - from.when < TAP)
            goTo(at + (event.clientX - box.left < box.width / 3 ? -1 : 1));
        }}
        onPointerCancel={() => {
          press.current = null;
          setHeld(false);
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <ReelContext.Provider value={value}>{children}</ReelContext.Provider>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/65 to-transparent px-3 pt-3 pb-10">
        <ol ref={bars} className="flex h-6 gap-1">
          {slides.map((one, index) => (
            <li key={one.id} className="flex-1">
              <button
                type="button"
                aria-label={`Slide ${index + 1} of ${slides.length}: ${one.label}`}
                aria-current={index === at ? "step" : undefined}
                onClick={() => goTo(index)}
                className="group/bar pointer-events-auto flex h-6 w-full cursor-pointer items-center rounded focus-visible:outline-2 focus-visible:outline-white"
              >
                <span className="h-0.75 w-full overflow-hidden rounded-full bg-white/35 transition-[height] group-hover/bar:h-1.5">
                  <span
                    data-fill
                    className="block size-full origin-left rounded-full bg-white"
                    style={{ transform: `scaleX(${index < at ? 1 : 0})` }}
                  />
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-1 flex min-h-9 items-center gap-2">
          <div className="min-w-0 flex-1 truncate text-sm font-medium [&_a]:pointer-events-auto">
            {heading}
          </div>
          <button
            type="button"
            onClick={toggle}
            className={cn(
              "pointer-events-auto flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
              ended ? "bg-white pr-4 pl-3 text-neutral-950" : "hover:bg-white/20",
            )}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
              {playing ? (
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
              ) : (
                <path d="M8 4.8v14.4L19.5 12z" />
              )}
            </svg>
            <span className={ended ? undefined : "sr-only"}>
              {ended ? "Watch again" : playing ? "Pause" : "Play"}
            </span>
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live={running ? "off" : "polite"}>
        {slide && `Slide ${at + 1} of ${slides.length}: ${slide.label}`}
      </p>
    </section>
  );
}

export interface StorySlideProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What the slide shows, for screen readers. */
  label: string;
  /** How long it stays. Give people time to read. */
  seconds?: number;
}

/** One slide. It fills the reel. */
export function StorySlide({ label, seconds = 5, className, children, ...props }: StorySlideProps) {
  const id = React.useId();
  const reel = React.useContext(ReelContext);
  const register = reel?.register;
  const waiting = reel?.current === undefined;
  const shown = reel?.current === id;

  React.useEffect(() => register?.({ id, label, seconds }), [register, id, label, seconds]);

  return (
    <div
      inert={!waiting && !shown}
      className={cn(
        "absolute inset-0 flex flex-col justify-end p-6 transition-[opacity,visibility] duration-300 motion-reduce:transition-none",
        waiting ? "not-first:invisible not-first:opacity-0" : !shown && "invisible opacity-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
