"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** The angle between two slides in the tray, in degrees. */
const STEP = 18;
/** How far the middle of the tray is from the left of its panel, in pixels. */
const HUB = 380;
/** Where the edge of the tray is, from the left of its panel. */
const RIM = 76;
const RADIUS = HUB - RIM;
/** How far a slide in the light sticks out of the tray. */
const PUSH = 26;

export interface WheelSlide {
  title: string;
  src: string;
  /** What the picture shows, for screen readers. */
  alt: string;
  /** A few small words under the title. */
  note?: string;
  /** Makes the picture a link. */
  href?: string;
}

interface Mote {
  along: number;
  across: number;
  speed: number;
  sway: number;
  size: number;
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** Where a slide is, counted in steps from the light. */
const offset = (slot: number, turned: number, slots: number) =>
  wrap(slot - turned + slots / 2, slots) - slots / 2;

const spin = (steps: number) => `rotate(${(-steps * STEP).toFixed(3)}deg)`;
const seen = (steps: number) => Math.min(1, Math.max(0, 3.4 - Math.abs(steps)));

export interface SlideWheelProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "onChange"> {
  /** What the pictures are, for screen readers. */
  label: string;
  /** The pictures, in order. A short list goes around the tray more than once. */
  slides: WheelSlide[];
  /** Seconds before the next slide. With 0 it never moves on by itself. */
  every?: number;
  /** Runs when another slide comes into the light. */
  onSlide?: (index: number) => void;
}

/** A slide projector: a round tray turns, and the next picture comes into focus on the wall. */
export function SlideWheel({
  label,
  slides,
  every = 6,
  onSlide,
  className,
  ...props
}: SlideWheelProps) {
  const stage = React.useRef<HTMLDivElement>(null);
  const wall = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const teeth = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const beam = React.useRef<HTMLDivElement>(null);
  const dust = React.useRef<HTMLCanvasElement>(null);
  const picture = React.useRef<HTMLImageElement>(null);
  const gone = React.useRef<HTMLImageElement>(null);
  const timer = React.useRef<SVGCircleElement>(null);
  const tray = React.useRef({
    target: 0,
    turned: 0,
    speed: 0,
    waited: 0,
    held: false,
    watched: false,
  });
  const wake = React.useRef<(() => void) | undefined>(undefined);

  const count = slides.length;
  const slots = count * Math.max(1, Math.ceil(9 / Math.max(1, count)));
  const [slot, setSlot] = React.useState(0);
  const [before, setBefore] = React.useState<number>();
  const [playing, setPlaying] = React.useState(every > 0);
  const at = count ? slot % count : 0;
  const settings = React.useRef({ every, playing, slots, at, onSlide });
  settings.current = { every, playing, slots, at, onSlide };

  const go = React.useCallback(
    (target: number) => {
      const { slots, at, onSlide } = settings.current;
      const next = wrap(target, slots);
      tray.current.target = target;
      tray.current.waited = 0;
      setSlot(next);
      const index = next % Math.max(1, count);
      if (index !== at) {
        setBefore(at);
        onSlide?.(index);
      }
      wake.current?.();
    },
    [count],
  );

  const jump = (to: number) => {
    const { target } = tray.current;
    go(target + Math.round(offset(to, target, slots)));
  };

  React.useEffect(() => {
    const area = stage.current;
    const screen = wall.current;
    const side = panel.current;
    const ring = teeth.current;
    const rows = list.current;
    const light = beam.current;
    const canvas = dust.current;
    const pen = canvas?.getContext("2d");
    if (!area || !screen || !side || !ring || !rows || !light || !canvas || !pen) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) setPlaying(false);

    let wide = 0;
    let high = 0;
    let corners: [number, number][] = [];
    let frame = 0;
    let last = 0;
    let clock = 0;
    let visible = false;
    const motes = Array.from(
      { length: 46 },
      (): Mote => ({
        along: Math.random(),
        across: Math.random(),
        speed: 0.012 + Math.random() * 0.03,
        sway: Math.random() * 7,
        size: 0.5 + Math.random() * 1.1,
      }),
    );

    const layout = () => {
      const box = area.getBoundingClientRect();
      const far = screen.getBoundingClientRect();
      const near = side.getBoundingClientRect();
      wide = box.width;
      high = box.height;
      const scale = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(wide * scale);
      canvas.height = Math.round(high * scale);
      pen.scale(scale, scale);
      const x = near.left - box.left + 12;
      const y = near.top - box.top + near.height / 2;
      const left = far.left - box.left;
      const right = far.right - box.left;
      const top = far.top - box.top;
      const bottom = far.bottom - box.top;
      const beside = near.left >= far.right - 1;
      corners = beside
        ? [
            [right - 8, top + 6],
            [right - 8, bottom - 6],
            [x, y + 20],
            [x, y - 20],
          ]
        : [
            [left + 6, bottom - 8],
            [right - 6, bottom - 8],
            [x + 52, y - 18],
            [x, y - 18],
          ];
      light.style.clipPath = `polygon(${corners.map(([a, b]) => `${a}px ${b}px`).join(",")})`;
    };

    const place = () => {
      const { turned } = tray.current;
      const { slots } = settings.current;
      ring.style.transform = `rotate(${((turned % 20) * STEP).toFixed(3)}deg)`;
      [...rows.children].forEach((row, index) => {
        if (!(row instanceof HTMLElement)) return;
        const steps = offset(index, turned, slots);
        const shown = seen(steps);
        row.style.transform = spin(steps);
        row.style.opacity = shown.toFixed(3);
        row.style.pointerEvents = shown > 0.3 ? "" : "none";
        const out = Math.max(0, 1 - Math.abs(steps) * 2.2);
        row.style.setProperty("--push", `${(-PUSH * out * out * (3 - 2 * out)).toFixed(2)}px`);
      });
    };

    const float = (passed: number) => {
      pen.clearRect(0, 0, wide, high);
      const [a, b, c, d] = corners;
      if (!a || !b || !c || !d) return;
      const mix = (from: number, to: number, part: number) => from + (to - from) * part;
      pen.fillStyle = "#fff";
      for (const mote of motes) {
        mote.along += mote.speed * passed;
        if (mote.along > 1) mote.along = 0;
        const { along, size, sway } = mote;
        const across = mote.across + Math.sin(clock * 0.35 + sway) * 0.07;
        const x = mix(mix(d[0], a[0], along), mix(c[0], b[0], along), across);
        const y = mix(mix(d[1], a[1], along), mix(c[1], b[1], along), across);
        const edge = Math.min(1, across * 8, (1 - across) * 8, along * 6, (1 - along) * 6);
        const glint = 0.45 + 0.55 * Math.sin(clock * 1.3 + sway * 3);
        pen.globalAlpha = Math.max(0, edge) * (0.2 + 0.6 * glint * glint);
        pen.beginPath();
        pen.arc(x, y, size, 0, Math.PI * 2);
        pen.fill();
      }
    };

    const tick = (passed: number) => {
      const { every, playing } = settings.current;
      const now = tray.current;
      clock += passed;
      const waits = now.held || now.watched || area.matches(":has(:focus-visible)");
      if (playing && every > 0 && !waits) now.waited += passed / every;
      if (now.waited >= 1) go(now.target + 1);
      timer.current?.style.setProperty("stroke-dashoffset", String(1 - Math.min(1, now.waited)));
      if (!now.held) {
        const parts = Math.max(1, Math.ceil(passed / 0.009));
        for (let part = 0; part < parts; part += 1) {
          const push = (now.target - now.turned) * 130 - now.speed * 15;
          now.speed += (push * passed) / parts;
          now.turned += (now.speed * passed) / parts;
        }
        if (Math.abs(now.target - now.turned) + Math.abs(now.speed) < 0.0005) {
          now.turned = now.target;
          now.speed = 0;
        }
      }
      light.style.opacity = (0.86 + 0.08 * Math.sin(clock * 9) * Math.sin(clock * 2.3)).toFixed(3);
      place();
      float(passed);
    };

    const draw = (now: number) => {
      const passed = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      tick(passed);
      frame = visible && !calm.matches ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (calm.matches) {
        if (!tray.current.held) tray.current.turned = tray.current.target;
        pen.clearRect(0, 0, wide, high);
        place();
        return;
      }
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    wake.current = start;

    const changed = () => {
      if (calm.matches) setPlaying(false);
      start();
    };
    const sizes = new ResizeObserver(layout);
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    layout();
    sizes.observe(area);
    sizes.observe(screen);
    sight.observe(area);
    calm.addEventListener("change", changed);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      wake.current = undefined;
      sizes.disconnect();
      sight.disconnect();
      calm.removeEventListener("change", changed);
    };
  }, [go]);

  React.useEffect(() => {
    const image = picture.current;
    if (!image || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const running = [
      image.animate([{ scale: 1.02 }, { scale: 1.1 }], {
        duration: 16000,
        direction: "alternate",
        iterations: Number.POSITIVE_INFINITY,
        easing: "ease-in-out",
      }),
    ];
    if (before !== undefined) {
      running.push(
        image.animate(
          [
            { opacity: 0, filter: "blur(18px) brightness(0.5)", translate: "0 -7%" },
            { opacity: 1, filter: "blur(14px) brightness(1.1)", translate: "0 0", offset: 0.25 },
            { filter: "blur(1px)", offset: 0.6 },
            { filter: "blur(5px)", offset: 0.78 },
            { opacity: 1, filter: "blur(0px) brightness(1)", translate: "0 0" },
          ],
          { duration: 1250, delay: 220, fill: "backwards", easing: "ease-out" },
        ),
      );
      const old = gone.current?.animate(
        [
          { opacity: 1, translate: "0 0", filter: "brightness(1)" },
          { opacity: 0, translate: "0 16%", filter: "brightness(0.3) blur(6px)" },
        ],
        { duration: 300, easing: "ease-in", fill: "forwards" },
      );
      const lamp = beam.current?.firstElementChild?.animate(
        [{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 0.9 }],
        { duration: 1100, easing: "ease-out" },
      );
      if (old) running.push(old);
      if (lamp) running.push(lamp);
    }
    return () => {
      for (const animation of running) animation.cancel();
    };
  }, [before]);

  const drag = React.useRef<{ x: number; y: number; from: number; time: number } | undefined>(
    undefined,
  );
  const sideways = React.useRef(false);
  const moved = React.useRef(false);

  const release = () => {
    const now = tray.current;
    if (drag.current && now.held) {
      now.held = false;
      go(Math.round(now.turned + Math.max(-1, Math.min(1, now.speed * 0.18))));
    }
    drag.current = undefined;
  };

  const slide = slides[at];
  const old = before === undefined ? undefined : slides[before];
  if (!slide) return null;
  const row = Array.from({ length: slots }, (_, index) => ({
    ...(slides[index % count] ?? slide),
    id: `slot ${index}`,
    index,
  }));
  const Frame = slide.href ? "a" : "div";
  const button =
    "grid size-9 place-items-center rounded-full text-muted-foreground outline-offset-2 outline-ring transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2";

  return (
    <section
      aria-label={label}
      aria-roledescription="carousel"
      className={cn("@container w-full text-left", className)}
      {...props}
    >
      <div
        ref={stage}
        className="relative isolate grid touch-pan-y select-none overflow-hidden @2xl:grid-cols-[minmax(0,1fr)_300px] @2xl:gap-x-10"
        onPointerEnter={(event) => {
          tray.current.watched = event.pointerType === "mouse";
        }}
        onPointerLeave={() => {
          tray.current.watched = false;
        }}
        onPointerDown={(event) => {
          moved.current = false;
          if (event.button) return;
          const now = tray.current;
          sideways.current =
            event.pointerType === "touch" || Boolean(wall.current?.contains(event.target as Node));
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            from: now.turned,
            time: event.timeStamp,
          };
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          const now = tray.current;
          const far = sideways.current
            ? (event.clientX - start.x) / 150
            : (event.clientY - start.y) / (RADIUS * STEP * (Math.PI / 180));
          if (!now.held) {
            if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 7) return;
            now.held = true;
            moved.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          const turned = start.from - far;
          const passed = Math.max(1, event.timeStamp - start.time) / 1000;
          now.speed =
            now.speed * 0.6 + Math.max(-20, Math.min(20, (turned - now.turned) / passed)) * 0.4;
          now.turned = turned;
          start.time = event.timeStamp;
          wake.current?.();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(event) => {
          if (!moved.current) return;
          moved.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div ref={wall} className="relative z-10 @2xl:my-6">
          <Frame
            href={slide.href}
            draggable={false}
            className="relative block aspect-3/2 overflow-hidden rounded-xl bg-neutral-950 outline-offset-2 outline-ring focus-visible:outline-2"
          >
            {old && (
              <img
                key={`old ${before}`}
                ref={gone}
                src={old.src}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full object-cover opacity-0"
              />
            )}
            <img
              key={at}
              ref={picture}
              src={slide.src}
              alt={slide.alt}
              draggable={false}
              className="absolute inset-0 size-full object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_60px_rgb(0_0_0/0.45)]"
            />
          </Frame>
        </div>

        <div
          ref={panel}
          className="relative h-72 cursor-grab overflow-hidden active:cursor-grabbing @2xl:h-auto"
          style={{
            maskImage:
              "linear-gradient(transparent, #000 16% 84%, transparent), linear-gradient(90deg, #000 60%, transparent)",
            maskComposite: "intersect",
          }}
        >
          <div
            aria-hidden
            className="absolute top-1/2 rounded-full border border-border bg-card shadow-[inset_0_0_0_10px_var(--color-muted),inset_0_0_40px_rgb(0_0_0/0.12)]"
            style={{ left: RIM, width: RADIUS * 2, height: RADIUS * 2, marginTop: -RADIUS }}
          >
            <div
              ref={teeth}
              className="absolute inset-0 rounded-full mask-[radial-gradient(closest-side,transparent_calc(100%-10px),black_calc(100%-10px))]"
              style={{
                background: `repeating-conic-gradient(from ${-90 - 0.5}deg, var(--color-foreground) 0 1deg, transparent 1deg ${STEP / 3}deg)`,
                opacity: 0.35,
              }}
            />
          </div>
          <ul ref={list} aria-label="Slides" className="absolute inset-x-0 top-1/2">
            {row.map(({ id, index, title, note, src }) => {
              const steps = offset(index, 0, slots);
              const chosen = index === slot;
              const copy = Math.floor(index / count) !== Math.floor(slot / count);
              return (
                <li
                  key={id}
                  aria-hidden={copy || undefined}
                  className="absolute inset-x-0 top-0"
                  style={{
                    transform: spin(steps),
                    transformOrigin: `${HUB}px 0`,
                    opacity: seen(steps),
                  }}
                >
                  <button
                    type="button"
                    tabIndex={chosen ? 0 : -1}
                    aria-current={chosen || undefined}
                    className="group absolute -top-8 left-0 flex h-16 w-75 items-center text-left outline-hidden"
                    onClick={() => jump(index)}
                    onKeyDown={(event) => {
                      const way = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[
                        event.key
                      ];
                      if (!way) return;
                      event.preventDefault();
                      const next = wrap(tray.current.target + way, slots);
                      go(tray.current.target + way);
                      list.current?.children[next]
                        ?.querySelector("button")
                        ?.focus({ preventScroll: true });
                    }}
                  >
                    <span
                      className="relative h-full shrink-0 overflow-hidden"
                      style={{ width: RIM + 1 }}
                    >
                      <span
                        className="absolute top-1/2 -mt-5.5 block h-11 w-15 rounded-[3px] bg-white p-1 shadow-sm ring-1 ring-black/15"
                        style={{ left: 34, transform: "translateX(var(--push, 0px))" }}
                      >
                        <img
                          src={src}
                          alt=""
                          draggable={false}
                          className="size-full rounded-[1px] object-cover"
                        />
                      </span>
                    </span>
                    <span
                      className={cn(
                        "ml-5 min-w-0 flex-1 rounded-md px-2 py-1 transition-colors duration-300 group-focus-visible:outline-2 group-focus-visible:outline-ring",
                        chosen
                          ? "text-foreground"
                          : "text-muted-foreground group-hover:text-foreground",
                      )}
                    >
                      <span className="block truncate text-lg font-semibold leading-tight tracking-tight">
                        {title}
                      </span>
                      {note && <span className="block truncate text-xs opacity-75">{note}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div ref={beam} aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <img
            src={slide.src}
            alt=""
            className="size-full scale-110 object-cover opacity-90 blur-2xl brightness-150 saturate-150"
          />
        </div>
        <canvas
          ref={dust}
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 size-full"
        />
      </div>

      <div className="mt-3 flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous slide"
          className={button}
          onClick={() => go(tray.current.target - 1)}
        >
          <Icon path="m14 6-6 6 6 6" />
        </button>
        {every > 0 && (
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            className={cn(button, "relative")}
            onClick={() => {
              setPlaying(!playing);
              wake.current?.();
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
              <circle
                ref={timer}
                cx="18"
                cy="18"
                r="16.5"
                pathLength={1}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="1"
                strokeDashoffset="1"
              />
            </svg>
            <Icon path={playing ? "M9.5 7v10M14.5 7v10" : "M9 6.5v11l8.5-5.5z"} />
          </button>
        )}
        <button
          type="button"
          aria-label="Next slide"
          className={button}
          onClick={() => go(tray.current.target + 1)}
        >
          <Icon path="m10 6 6 6-6 6" />
        </button>
        <span aria-hidden className="ml-2 text-xs tabular-nums text-muted-foreground">
          {at + 1} / {count}
        </span>
        <span className="sr-only" aria-live={playing ? "off" : "polite"}>
          {`Slide ${at + 1} of ${count}: ${slide.title}`}
        </span>
      </div>
    </section>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
