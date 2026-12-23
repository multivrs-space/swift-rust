"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** From this width the titles stand beside the picture. Below it they lie under it. */
const WIDE = 640;
/** The space between two titles that lie side by side, in pixels. */
const GAP = 30;
/** Fewer titles than this would leave holes in the arc, so a short list repeats. */
const FULL = 7;

export interface TitleArcItem {
  title: string;
  /** The picture to show while this title is chosen. */
  src?: string;
  /** What the picture shows, for screen readers. */
  alt?: string;
  /** A few small words under the title. */
  note?: string;
  /** Where the title leads when it is chosen and pressed again. */
  href?: string;
}

export interface TitleArcProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "onChange"> {
  /** What the titles are, for screen readers. */
  label: string;
  /** The titles, in order, each with its own picture. */
  items: TitleArcItem[];
  /** Where the picture stands. In a narrow space it is always above the titles. */
  picture?: "left" | "right" | "none";
  /** How much the list bends, from 0 (straight) to 1. */
  curve?: number;
  /** Pixels between two titles beside the picture. */
  spacing?: number;
  /** Seconds before the next title. With 0 it never moves on by itself. */
  every?: number;
  /** Goes from the last title on to the first. */
  loop?: boolean;
  /** Lets the mouse wheel turn the list. */
  wheel?: boolean;
  /** The color that fills the chosen title. Any CSS color. */
  accent?: string;
  /** Runs when another title is chosen. */
  onItem?: (index: number) => void;
  /** Runs when the chosen title is pressed. */
  onPick?: (index: number) => void;
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;
const between = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const ease = (value: number) => value * value * (3 - 2 * value);

/** A list of titles that turns along an arc, with a picture that changes as it turns. */
export function TitleArc({
  label,
  items,
  picture = "left",
  curve = 0.5,
  spacing = 76,
  every = 3.5,
  loop = true,
  wheel = true,
  accent,
  onItem,
  onPick,
  className,
  style,
  ...props
}: TitleArcProps) {
  const stage = React.useRef<HTMLDivElement>(null);
  const frame = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const arc = React.useRef({
    target: 0,
    turned: 0,
    speed: 0,
    waited: 0,
    held: false,
    watched: false,
    wide: true,
    span: 140,
  });
  const wake = React.useRef<(() => void) | undefined>(undefined);

  const count = items.length;
  const slots = loop ? count * Math.max(1, Math.ceil(FULL / Math.max(1, count))) : count;
  const [slot, setSlot] = React.useState(0);
  const [playing, setPlaying] = React.useState(every > 0);
  const at = count ? slot % count : 0;
  const settings = React.useRef({
    every,
    playing,
    slots,
    loop,
    wheel,
    curve,
    spacing,
    picture,
    at,
  });
  settings.current = { every, playing, slots, loop, wheel, curve, spacing, picture, at };
  const told = React.useRef(onItem);
  told.current = onItem;

  const go = React.useCallback(
    (to: number) => {
      const { slots, loop, at } = settings.current;
      if (!slots) return;
      const target = loop ? to : between(to, 0, slots - 1);
      const next = wrap(target, slots);
      if (target !== arc.current.target) arc.current.waited = 0;
      arc.current.target = target;
      setSlot(next);
      if (next % count !== at) told.current?.(next % count);
      wake.current?.();
    },
    [count],
  );

  /** How many steps a title is from the middle. */
  const steps = (index: number, turned: number) =>
    loop ? wrap(index - turned + slots / 2, slots) - slots / 2 : index - turned;

  React.useEffect(() => {
    const area = stage.current;
    const rows = list.current;
    if (!area || !rows) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) setPlaying(false);

    let request = 0;
    let last = 0;
    let visible = false;
    let shown = calm.matches ? 1 : 0;
    let widths: number[] = [];
    const filled: number[] = [];

    const measure = () => {
      arc.current.wide = area.clientWidth >= WIDE;
      widths = [...rows.children].map((row) => (row as HTMLElement).offsetWidth);
    };

    const place = () => {
      if (widths.length !== rows.children.length) measure();
      const { turned, waited, wide, target } = arc.current;
      const { slots, loop, curve, spacing, picture, every, playing } = settings.current;
      const base = Math.floor(turned);
      const part = turned - base;
      const span = (from: number) =>
        ((widths[wrap(from, slots)] ?? 0) + (widths[wrap(from + 1, slots)] ?? 0)) / 2 + GAP;
      arc.current.span = span(base);
      const bend = between(curve, 0, 1);
      const mirror = wide && picture === "right" ? -1 : 1;
      const chosen = wrap(target, slots);

      [...rows.children].forEach((child, index) => {
        const row = child as HTMLElement;
        const away = loop ? wrap(index - turned + slots / 2, slots) - slots / 2 : index - turned;
        const near = Math.max(0, 1 - Math.abs(away));
        const opacity = Math.max(0, 1 - Math.abs(away) * (wide ? 0.35 : 0.55)) * shown;

        let x = 0;
        let y = 0;
        let angle = 0;
        if (wide) {
          angle = away * bend * 0.5;
          const radius = bend ? spacing / (bend * 0.5) : 0;
          x = bend ? -radius * (1 - Math.cos(angle)) * mirror : 0;
          y = bend ? radius * Math.sin(angle) : away * spacing;
        } else {
          const whole = Math.round(away + part);
          let along = -part * span(base);
          for (let step = 0; step < whole; step += 1) along += span(base + step);
          for (let step = 0; step > whole; step -= 1) along -= span(base + step - 1);
          const radius = bend ? 190 / bend : 0;
          angle = bend ? between(along / radius, -1.5, 1.5) : 0;
          x = bend ? radius * Math.sin(angle) : along;
          y = bend ? radius * (1 - Math.cos(angle)) : 0;
        }

        if (index === chosen) {
          filled[index] = playing && every > 0 ? waited : (filled[index] ?? 0);
        } else if (near === 0) {
          filled[index] = 0;
        }
        row.style.setProperty("--x", `${x.toFixed(2)}px`);
        row.style.setProperty("--y", `${y.toFixed(2)}px`);
        row.style.setProperty("--turn", `${(angle * mirror).toFixed(4)}rad`);
        row.style.setProperty("--size", (1 - Math.min(3, Math.abs(away)) * 0.05).toFixed(4));
        row.style.setProperty("--near", `${(near * 100).toFixed(1)}%`);
        row.style.setProperty("--done", (filled[index] ?? 0).toFixed(4));
        row.style.setProperty("--note", Math.max(0, 1 - Math.abs(away) * 2).toFixed(3));
        row.style.opacity = opacity.toFixed(3);
        row.style.pointerEvents = opacity > 0.12 ? "" : "none";
      });

      const pictures = frame.current?.querySelectorAll<HTMLElement>("[data-picture]");
      if (!pictures?.length) return;
      const from = wrap(base, slots) % pictures.length;
      const to = wrap(base + 1, slots) % pictures.length;
      const haze = Math.sin(Math.PI * part);
      pictures.forEach((image, index) => {
        const over = index === to && part > 0 && to !== from;
        const seen = index === from || over;
        image.style.visibility = seen ? "visible" : "hidden";
        if (!seen) return;
        image.style.zIndex = over ? "1" : "0";
        image.style.opacity = over ? ease(between((part - 0.15) / 0.7, 0, 1)).toFixed(3) : "1";
        image.style.filter = haze > 0.01 ? `blur(${(haze * 18).toFixed(2)}px)` : "";
        image.style.transform = `scale(${(1 + haze * 0.09).toFixed(4)})`;
      });
    };

    const tick = (passed: number) => {
      const now = arc.current;
      const { every, playing, slots, loop } = settings.current;
      shown = Math.min(1, shown + passed * 1.8);
      const waits = now.held || now.watched || area.matches(":has(:focus-visible)");
      const more = loop ? slots > 1 : now.target < slots - 1;
      if (playing && every > 0) {
        if (!waits) now.waited = Math.min(1, now.waited + passed / every);
        if (now.waited >= 1 && more && !waits) go(now.target + 1);
      } else {
        const chosen = wrap(now.target, slots);
        filled[chosen] = Math.min(1, (filled[chosen] ?? 0) + passed * 2.5);
      }
      if (!now.held) {
        const parts = Math.max(1, Math.ceil(passed / 0.008));
        for (let part = 0; part < parts; part += 1) {
          now.speed += (((now.target - now.turned) * 170 - now.speed * 26) * passed) / parts;
          now.turned += (now.speed * passed) / parts;
        }
        if (Math.abs(now.target - now.turned) + Math.abs(now.speed) < 0.001) {
          now.turned = now.target;
          now.speed = 0;
        }
      }
      place();
    };

    const resting = () => {
      const { target, turned, held, waited } = arc.current;
      const { every, playing, slots, loop } = settings.current;
      const ends = !loop && target >= slots - 1 && waited >= 1;
      const full = (filled[wrap(target, slots)] ?? 0) >= 1;
      return !held && turned === target && shown >= 1 && (playing && every > 0 ? ends : full);
    };

    const draw = (time: number) => {
      const passed = between((time - last) / 1000, 0, 0.05);
      last = time;
      tick(passed);
      request = visible && !calm.matches && !resting() ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (calm.matches) {
        const now = arc.current;
        if (!now.held) now.turned = now.target;
        now.speed = 0;
        shown = 1;
        filled.fill(0);
        filled[wrap(now.target, settings.current.slots)] = 1;
        place();
        return;
      }
      if (request || !visible) return;
      last = performance.now();
      request = requestAnimationFrame(draw);
    };
    wake.current = start;

    let pushed = 0;
    let pushedAt = 0;
    let steppedAt = 0;
    const roll = (event: WheelEvent) => {
      const { wheel, loop, slots } = settings.current;
      if (!wheel || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const way = Math.sign(event.deltaY);
      const next = arc.current.target + way;
      if (!way || slots < 2 || (!loop && (next < 0 || next >= slots))) return;
      event.preventDefault();
      if (event.timeStamp - pushedAt > 200 || Math.sign(pushed) !== way) pushed = 0;
      pushedAt = event.timeStamp;
      pushed += event.deltaMode ? event.deltaY * 30 : event.deltaY;
      if (Math.abs(pushed) < 40 || event.timeStamp - steppedAt < 160) return;
      pushed = 0;
      steppedAt = event.timeStamp;
      go(next);
    };

    const changed = () => {
      if (calm.matches) setPlaying(false);
      start();
    };
    const resized = () => {
      measure();
      place();
    };
    const sizes = new ResizeObserver(resized);
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    resized();
    sizes.observe(area);
    for (const row of rows.children) sizes.observe(row);
    sight.observe(area);
    area.addEventListener("wheel", roll, { passive: false });
    calm.addEventListener("change", changed);
    return () => {
      visible = false;
      cancelAnimationFrame(request);
      wake.current = undefined;
      sizes.disconnect();
      sight.disconnect();
      area.removeEventListener("wheel", roll);
      calm.removeEventListener("change", changed);
    };
  }, [go]);

  const drag = React.useRef<{ x: number; y: number; from: number; time: number } | undefined>(
    undefined,
  );
  const moved = React.useRef(false);

  const release = () => {
    const now = arc.current;
    if (drag.current && now.held) {
      now.held = false;
      go(Math.round(now.turned + between(now.speed * 0.1, -3, 3)));
    }
    drag.current = undefined;
  };

  const press = (event: React.MouseEvent, index: number) => {
    const { target } = arc.current;
    if (index !== slot) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      go(target + Math.round(steps(index, target)));
      return;
    }
    onPick?.(index % count);
  };

  const steer = (event: React.KeyboardEvent) => {
    const { target } = arc.current;
    const way = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    const to =
      event.key === "Home"
        ? target - at
        : event.key === "End"
          ? target - at + count - 1
          : way && target + way;
    if (to === undefined) return;
    event.preventDefault();
    go(to);
    const next = loop ? wrap(to, slots) : between(to, 0, slots - 1);
    list.current?.children[next]
      ?.querySelector<HTMLElement>("a, button")
      ?.focus({ preventScroll: true });
  };

  const now = items[at];
  if (!now) return null;
  const rows = Array.from({ length: slots }, (_, index) => ({
    ...(items[index % count] ?? now),
    id: `title ${index}`,
    index,
  }));

  return (
    <section
      aria-label={label}
      aria-roledescription="carousel"
      className={cn(
        "@container relative w-full overflow-hidden text-left [--arc-fill:var(--color-orange-600)] dark:[--arc-fill:var(--color-orange-400)]",
        className,
      )}
      style={accent ? ({ "--arc-fill": accent, ...style } as React.CSSProperties) : style}
      {...props}
    >
      <div
        ref={stage}
        className={cn(
          "flex h-full cursor-grab touch-pan-y touch-pinch-zoom select-none flex-col items-center justify-center gap-6 py-6 active:cursor-grabbing @[640px]:gap-16",
          picture === "right" ? "@[640px]:flex-row-reverse" : "@[640px]:flex-row",
        )}
        onPointerEnter={(event) => {
          arc.current.watched = event.pointerType === "mouse";
        }}
        onPointerLeave={() => {
          arc.current.watched = false;
        }}
        onPointerDown={(event) => {
          moved.current = false;
          if (event.button) return;
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            from: arc.current.turned,
            time: event.timeStamp,
          };
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start) return;
          const now = arc.current;
          if (!now.held) {
            if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 7) return;
            now.held = true;
            now.speed = 0;
            moved.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          const far = now.wide
            ? (event.clientY - start.y) / spacing
            : (event.clientX - start.x) / Math.max(60, now.span);
          let turned = start.from - far;
          if (!loop) turned = between(turned, -0.35, slots - 0.65);
          const passed = Math.max(1, event.timeStamp - start.time) / 1000;
          now.speed = now.speed * 0.6 + between((turned - now.turned) / passed, -20, 20) * 0.4;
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
        {picture !== "none" && (
          <div
            ref={frame}
            className="relative isolate aspect-[0.78] w-[min(66%,17rem)] shrink-0 overflow-hidden rounded-[14px] bg-muted @[640px]:w-[min(36%,21.25rem)]"
          >
            {items.map(({ title, src, alt }, index) => (
              <div
                key={title}
                data-picture
                aria-hidden={index !== at || undefined}
                className="absolute inset-0"
                style={{ visibility: index ? "hidden" : "visible" }}
              >
                {src && (
                  <img
                    src={src}
                    alt={alt ?? ""}
                    draggable={false}
                    className="size-full object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="relative h-24 w-full @[640px]:h-[26rem] @[640px]:w-auto @[640px]:max-w-80 @[640px]:flex-1 @[640px]:touch-pinch-zoom">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={cn(
              "absolute top-1/2 hidden size-4 -translate-y-1/2 text-muted-foreground @[640px]:block",
              picture === "right" ? "right-1 rotate-180" : "left-1",
            )}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
          <ul
            ref={list}
            aria-label="Titles"
            className="absolute inset-0 mask-[linear-gradient(90deg,transparent,#000_16%_84%,transparent)] @[640px]:-inset-x-16 @[640px]:-inset-y-6 @[640px]:mask-[linear-gradient(transparent,#000_5rem_calc(100%-5rem),transparent)]"
          >
            {rows.map(({ id, index, title, note, href }) => {
              const chosen = index === slot;
              const copy = Math.floor(index / count) !== Math.floor(slot / count);
              const Tag = href ? "a" : "button";
              return (
                <li
                  key={id}
                  aria-hidden={copy || undefined}
                  className={cn(
                    "absolute top-1/3 left-1/2 max-w-4/5 [transform:translate(calc(var(--x,0px)-50%),calc(var(--y,0px)-50%))_rotate(var(--turn,0rad))_scale(var(--size,1))] @[640px]:top-1/2 @[640px]:max-w-[calc(100%-10.25rem)] @[640px]:[transform:translate(var(--x,0px),calc(var(--y,0px)-50%))_rotate(var(--turn,0rad))_scale(var(--size,1))]",
                    picture === "right"
                      ? "@[640px]:right-25 @[640px]:left-auto @[640px]:origin-right"
                      : "@[640px]:left-25 @[640px]:origin-left",
                  )}
                  style={{ opacity: index ? 0 : 1 }}
                >
                  <Tag
                    {...(href ? { href } : { type: "button" as const })}
                    draggable={false}
                    tabIndex={chosen ? 0 : -1}
                    aria-current={chosen || undefined}
                    className="block max-w-full cursor-pointer rounded-md outline-offset-4 outline-ring [--rest:var(--color-muted-foreground)] focus-visible:outline-2 hover:[--rest:var(--color-foreground)]"
                    onClick={(event: React.MouseEvent) => press(event, index)}
                    onKeyDown={steer}
                  >
                    <span
                      className="block truncate bg-clip-text pb-[0.1em] text-2xl leading-tight font-semibold tracking-tight text-transparent @[640px]:text-3xl"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, color-mix(in oklab, var(--arc-fill) var(--near, 0%), var(--rest)) calc(var(--done, 0) * 125% - 25%), var(--rest) calc(var(--done, 0) * 125%))",
                      }}
                    >
                      {title}
                    </span>
                  </Tag>
                  {note && (
                    <span
                      className={cn(
                        "pointer-events-none absolute top-full left-1/2 -translate-x-1/2 text-xs whitespace-nowrap text-muted-foreground",
                        picture === "right"
                          ? "@[640px]:right-0 @[640px]:left-auto @[640px]:translate-x-0"
                          : "@[640px]:left-0 @[640px]:translate-x-0",
                      )}
                      style={{ opacity: "var(--note, 1)" }}
                    >
                      {note}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {every > 0 && (
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full text-muted-foreground opacity-60 -outline-offset-2 outline-ring transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2"
          onClick={() => {
            setPlaying(!playing);
            requestAnimationFrame(() => wake.current?.());
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={playing ? "M9.5 7v10M14.5 7v10" : "M9 6.5v11l8.5-5.5z"} />
          </svg>
        </button>
      )}
      <span className="sr-only" aria-live={playing ? "off" : "polite"}>
        {`${at + 1} of ${count}: ${now.title}`}
      </span>
    </section>
  );
}
