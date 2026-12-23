"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Pixels between two marks of the ruler. */
const MARK = 19.5;
/** Marks on each side of the play button. */
const MARKS = 9;
/** How wide a record is next to its cover. */
const RECORD = 0.935;
/** The color of the button for a cover that has none of its own, as hue and saturation. */
const PLAIN = "0 0%";

export interface RecordFanItem {
  title: string;
  /** The cover. Pictures from another site must allow it for `accent` to follow them. */
  src: string;
  /** Who made it, under the title. */
  artist?: string;
  /** What the cover shows, for screen readers. */
  alt?: string;
  /** Where the cover in the middle leads. Only used when `record` is off. */
  href?: string;
}

export interface RecordFanProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "onPlay"> {
  /** What the covers are, for screen readers. */
  label: string;
  /** The covers, in order. */
  items: RecordFanItem[];
  /** The width of the middle cover in pixels. In a narrow space it gets smaller. */
  size?: number;
  /** From the middle to the cover beside it, as a part of the cover's width. */
  spread?: number;
  /** How closely the covers further out sit together, from 0 to 0.8. */
  stack?: number;
  /** Degrees each cover leans, like cards in a hand. */
  tilt?: number;
  /** Degrees the covers at the sides turn away. */
  turn?: number;
  /** How many covers to show on each side of the middle one. */
  visible?: number;
  /** How much the covers at the sides fade, from 0 to 1. Pointing at one brings it back. */
  dim?: number;
  /** Puts a record in every cover. Pressing the middle one takes it out and spins it. */
  record?: boolean;
  /** The color of the records. Any CSS color. */
  vinyl?: string;
  /** Turns a record makes in a minute. */
  rpm?: number;
  /** The color of the button. Left out, it follows the cover in the middle. */
  accent?: string;
  /** Seconds before the next cover. With 0 it never moves on by itself. */
  every?: number;
  /** Goes from the last cover on to the first. */
  loop?: boolean;
  /** Lets the mouse wheel move the covers. */
  wheel?: boolean;
  /** Runs when another cover comes to the middle. */
  onItem?: (index: number) => void;
  /** Runs when a record starts or stops. */
  onPlay?: (index: number, playing: boolean) => void;
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;
const between = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The strongest color in a picture, as a hue and a saturation. */
function vividOf(image: HTMLImageElement): string {
  const side = 32;
  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;
  const paper = canvas.getContext("2d", { willReadFrequently: true });
  if (!paper) return PLAIN;
  paper.drawImage(image, 0, 0, side, side);
  const { data } = paper.getImageData(0, 0, side, side);
  const groups = Array.from({ length: 24 }, () => ({ weight: 0, hue: 0, strength: 0 }));
  for (let at = 0; at < data.length; at += 4) {
    const [red = 0, green = 0, blue = 0] = [data[at], data[at + 1], data[at + 2]];
    const high = Math.max(red, green, blue);
    const spread = high - Math.min(red, green, blue);
    if (spread < 24) continue;
    const hue =
      high === red
        ? wrap((green - blue) / spread, 6)
        : high === green
          ? (blue - red) / spread + 2
          : (red - green) / spread + 4;
    const strength = spread / high;
    const weight = strength * strength * (high / 255);
    const group = groups[Math.floor(hue * 4) % 24];
    if (!group) continue;
    group.weight += weight;
    group.hue += hue * 60 * weight;
    group.strength += strength * weight;
  }
  const best = groups.reduce((top, group) => (group.weight > top.weight ? group : top));
  if (best.weight < 4) return PLAIN;
  const strength = between((best.strength / best.weight) * 100, 35, 85);
  return `${Math.round(best.hue / best.weight)} ${Math.round(strength)}%`;
}

/** A fan of album covers. The one in the middle holds a record that slides out and spins. */
export function RecordFan({
  label,
  items,
  size = 290,
  spread = 0.52,
  stack = 0.5,
  tilt = 5,
  turn = 22,
  visible = 3,
  dim = 0.45,
  record = true,
  vinyl = "#141217",
  rpm = 33,
  accent,
  every = 4,
  loop = true,
  wheel = true,
  onItem,
  onPlay,
  className,
  style,
  ...props
}: RecordFanProps) {
  const stage = React.useRef<HTMLElement>(null);
  const list = React.useRef<HTMLUListElement>(null);
  const ruler = React.useRef<HTMLDivElement>(null);
  const caption = React.useRef<HTMLDivElement>(null);
  const fan = React.useRef({
    target: 0,
    turned: 0,
    speed: 0,
    open: 0,
    peek: 0,
    angle: 0,
    spin: 0,
    waited: 0,
    out: 0,
    held: false,
    watched: false,
    pointed: false,
    dirty: true,
  });
  const wake = React.useRef<(() => void) | undefined>(undefined);

  const count = items.length;
  const slots = loop
    ? count * Math.max(1, Math.ceil((visible * 2 + 2) / Math.max(1, count)))
    : count;
  const [slot, setSlot] = React.useState(0);
  const [seen, setSeen] = React.useState(0);
  const [spinning, setSpinning] = React.useState(false);
  const [moving, setMoving] = React.useState(every > 0);
  const [tones, setTones] = React.useState<Record<string, string>>({});
  const at = count ? slot % count : 0;

  const options = {
    spread,
    stack,
    tilt,
    turn,
    visible,
    dim,
    rpm,
    every,
    loop,
    wheel,
    slots,
    count,
    at,
    spinning,
    moving,
  };
  const settings = React.useRef(options);
  settings.current = options;
  const told = React.useRef({ onItem, onPlay });
  told.current = { onItem, onPlay };

  const spin = React.useCallback((on: boolean) => {
    const { spinning, at } = settings.current;
    if (on === spinning) return;
    settings.current = { ...settings.current, spinning: on };
    if (on) fan.current.out = fan.current.target;
    fan.current.waited = 0;
    setSpinning(on);
    told.current.onPlay?.(at, on);
    wake.current?.();
  }, []);

  const go = React.useCallback(
    (to: number) => {
      const { slots, loop, at, count } = settings.current;
      if (!slots) return;
      const target = loop ? to : between(to, 0, slots - 1);
      const next = wrap(target, slots);
      if (target !== fan.current.target) {
        spin(false);
        fan.current.waited = 0;
      }
      fan.current.target = target;
      settings.current = { ...settings.current, at: next % count };
      setSlot(next);
      if (next % count !== at) told.current.onItem?.(next % count);
      wake.current?.();
    },
    [spin],
  );

  const source = items[at]?.src;
  const tone = source ? tones[source] : undefined;
  React.useEffect(() => {
    if (accent || !source || tone) return;
    let gone = false;
    const image = new Image();
    image.crossOrigin = "anonymous";
    const keep = (found: string) => {
      if (!gone) setTones((all) => ({ ...all, [source]: found }));
    };
    image.onload = () => {
      try {
        keep(vividOf(image));
      } catch {
        keep(PLAIN);
      }
    };
    image.onerror = () => keep(PLAIN);
    image.src = source;
    return () => {
      gone = true;
    };
  }, [accent, source, tone]);

  React.useEffect(() => {
    const area = stage.current;
    const covers = list.current;
    if (!area || !covers) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) setMoving(false);

    let request = 0;
    let last = 0;
    let onScreen = false;

    const place = () => {
      const now = fan.current;
      const { turned, open, peek, angle } = now;
      const { spread, stack, tilt, turn, visible, dim, loop, slots } = settings.current;

      for (const child of covers.children) {
        const cover = child as HTMLElement;
        const index = Number(cover.dataset.slot);
        const away = loop ? wrap(index - turned + slots / 2, slots) - slots / 2 : index - turned;
        const far = Math.abs(away);
        const side = Math.sign(away);
        const first = Math.min(1, far);
        const middle = 1 - first;
        const shows = between(visible + 1 - far, 0, 1);
        cover.style.visibility = shows > 0 ? "visible" : "hidden";
        if (shows <= 0) continue;

        const reach =
          spread * first +
          0.19 * Math.sin(Math.PI * first) +
          Math.max(0, far - 1) * spread * (1 - stack * 1.2);
        const x = side * (reach + open * 0.255 * first) - open * 0.293 * middle;
        const lean = side * tilt * far ** 0.6;
        const facing = side * turn * first;
        cover.style.transform = `translateX(calc(var(--cover) * ${x.toFixed(4)})) rotateY(${facing.toFixed(2)}deg) rotate(${lean.toFixed(2)}deg) scale(${(1 / (1 + far * 0.2)).toFixed(4)})`;
        cover.style.zIndex = String(100 - Math.round(far * 10));
        cover.style.opacity = shows.toFixed(3);
        cover.style.setProperty("--dim", between(dim * far * 0.45, 0, 0.9).toFixed(3));

        const disc = cover.querySelector<HTMLElement>("[data-record]");
        if (!disc) continue;
        const its = index === wrap(now.out, slots) ? open : 0;
        const slid = middle * (its * 0.527 + peek * 0.13 * (1 - its));
        disc.style.visibility = slid > 0.002 ? "visible" : "hidden";
        disc.style.transform = `translateX(calc(var(--cover) * ${slid.toFixed(4)}))`;
        const face = disc.querySelector<HTMLElement>("[data-face]");
        if (face) face.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      }

      const base = Math.round(turned);
      const part = turned - base;
      const words = caption.current;
      if (words) {
        words.style.opacity = between(1.1 - Math.abs(part) * 3.2, 0, 1).toFixed(3);
        words.style.transform = `translateX(${(-part * 110).toFixed(1)}px)`;
      }
      const marks = ruler.current?.querySelectorAll<HTMLElement>("[data-mark]") ?? [];
      marks.forEach((mark, index) => {
        const whole = index - MARKS;
        const away = whole - part;
        const real = loop || (base + whole >= 0 && base + whole < slots);
        mark.style.transform = `translateX(${(away * MARK + between(away, -1, 1) * MARK).toFixed(2)}px)`;
        mark.style.opacity = real ? between((Math.abs(away) - 0.4) * 2, 0, 1).toFixed(3) : "0";
      });
      setSeen(wrap(base, slots));
      now.dirty = false;
    };

    const toward = (from: number, to: number, rate: number, passed: number) => {
      const next = to + (from - to) * Math.exp(-rate * passed);
      return Math.abs(next - to) < 0.0005 ? to : next;
    };

    const tick = (passed: number) => {
      const now = fan.current;
      const { every, moving, spinning, rpm, slots, loop } = settings.current;
      const waits =
        spinning || now.held || now.watched || area.matches(":has([data-fan] :focus-visible)");
      const more = loop ? slots > 1 : now.target < slots - 1;
      if (moving && every > 0 && more && !waits) {
        now.waited += passed / every;
        if (now.waited >= 1) go(now.target + 1);
      }

      const before = [now.turned, now.open, now.peek, now.angle].join();
      if (!now.held) {
        const parts = Math.max(1, Math.ceil(passed / 0.008));
        for (let part = 0; part < parts; part += 1) {
          now.speed += (((now.target - now.turned) * 110 - now.speed * 20) * passed) / parts;
          now.turned += (now.speed * passed) / parts;
        }
        if (Math.abs(now.target - now.turned) + Math.abs(now.speed) < 0.002) {
          now.turned = now.target;
          now.speed = 0;
        }
      }
      const settled = Math.abs(now.target - now.turned) < 0.25;
      now.open = toward(now.open, spinning && settled ? 1 : 0, 6.5, passed);
      now.peek = toward(now.peek, now.pointed && !now.held && settled ? 1 : 0, 9, passed);
      now.spin = toward(now.spin, spinning ? 1 : 0, 2.5, passed);
      if (now.open > 0) now.angle = (now.angle + now.spin * rpm * 6 * passed) % 360;
      if (now.dirty || before !== [now.turned, now.open, now.peek, now.angle].join()) place();
    };

    const resting = () => {
      const now = fan.current;
      const { every, moving, spinning, slots, loop } = settings.current;
      const more = loop ? slots > 1 : now.target < slots - 1;
      return (
        !now.held &&
        !spinning &&
        now.turned === now.target &&
        now.open === 0 &&
        now.peek === (now.pointed ? 1 : 0) &&
        !(moving && every > 0 && more)
      );
    };

    const draw = (time: number) => {
      const passed = between((time - last) / 1000, 0, 0.05);
      last = time;
      tick(passed);
      request = onScreen && !calm.matches && !resting() ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (calm.matches) {
        const now = fan.current;
        if (!now.held) now.turned = now.target;
        now.speed = 0;
        now.open = settings.current.spinning ? 1 : 0;
        now.peek = 0;
        place();
        return;
      }
      if (request || !onScreen) return;
      last = performance.now();
      request = requestAnimationFrame(draw);
    };
    wake.current = start;

    let pushed = 0;
    let pushedAt = 0;
    let steppedAt = 0;
    const roll = (event: WheelEvent) => {
      const { wheel, loop, slots } = settings.current;
      if (!wheel || event.ctrlKey) return;
      const push = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const way = Math.sign(push);
      const next = fan.current.target + way;
      if (!way || slots < 2 || (!loop && (next < 0 || next >= slots))) return;
      event.preventDefault();
      if (event.timeStamp - pushedAt > 200 || Math.sign(pushed) !== way) pushed = 0;
      pushedAt = event.timeStamp;
      pushed += event.deltaMode ? push * 30 : push;
      if (Math.abs(pushed) < 40 || event.timeStamp - steppedAt < 160) return;
      pushed = 0;
      steppedAt = event.timeStamp;
      go(next);
    };

    const changed = () => {
      if (calm.matches) setMoving(false);
      start();
    };
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      start();
    });
    place();
    sight.observe(area);
    area.addEventListener("wheel", roll, { passive: false });
    calm.addEventListener("change", changed);
    return () => {
      onScreen = false;
      cancelAnimationFrame(request);
      wake.current = undefined;
      sight.disconnect();
      area.removeEventListener("wheel", roll);
      calm.removeEventListener("change", changed);
    };
  }, [go]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: draws again when one of these changes
  React.useEffect(() => {
    fan.current.dirty = true;
    wake.current?.();
  }, [spread, stack, tilt, turn, visible, dim, slots, record, moving, seen]);

  const drag = React.useRef<
    { x: number; y: number; from: number; time: number; step: number } | undefined
  >(undefined);
  const moved = React.useRef(false);

  const grab = (event: React.PointerEvent, step: number) => {
    moved.current = false;
    if (event.button) return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      from: fan.current.turned,
      time: event.timeStamp,
      step,
    };
  };

  const pull = (event: React.PointerEvent) => {
    const start = drag.current;
    if (!start) return;
    const now = fan.current;
    if (!now.held) {
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 7) return;
      now.held = true;
      now.speed = 0;
      moved.current = true;
      spin(false);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    let turned = start.from - (event.clientX - start.x) / start.step;
    if (!loop) turned = between(turned, -0.3, slots - 0.7);
    const passed = Math.max(1, event.timeStamp - start.time) / 1000;
    now.speed = now.speed * 0.6 + between((turned - now.turned) / passed, -20, 20) * 0.4;
    now.turned = turned;
    start.time = event.timeStamp;
    wake.current?.();
  };

  const release = () => {
    const now = fan.current;
    if (drag.current && now.held) {
      now.held = false;
      go(Math.round(now.turned + between(now.speed * 0.06, -2, 2)));
    }
    drag.current = undefined;
  };

  const handlers = {
    onPointerMove: pull,
    onPointerUp: release,
    onPointerCancel: release,
    onClickCapture: (event: React.MouseEvent) => {
      if (!moved.current || event.detail === 0) return;
      moved.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };

  const press = (event: React.MouseEvent, index: number) => {
    const { target } = fan.current;
    if (index !== slot) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      go(target + (loop ? wrap(index - target + slots / 2, slots) - slots / 2 : index - target));
      return;
    }
    if (record) spin(!spinning);
  };

  const steer = (event: React.KeyboardEvent) => {
    const { target } = fan.current;
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const to =
      event.key === "Home"
        ? target - at
        : event.key === "End"
          ? target - at + count - 1
          : way && target + way;
    if (to === undefined) return;
    event.preventDefault();
    go(to);
    if (!(event.target as HTMLElement).closest("li")) return;
    const next = loop ? wrap(to, slots) : between(to, 0, slots - 1);
    list.current?.children[next]
      ?.querySelector<HTMLElement>("a, button")
      ?.focus({ preventScroll: true });
  };

  const now = items[at];
  const named = items[seen % Math.max(1, count)];
  if (!now || !named) return null;
  const covers = Array.from({ length: slots }, (_, index) => ({
    ...(items[index % count] ?? now),
    id: `cover ${index}`,
    index,
  }));
  const step =
    "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-30";

  return (
    <section
      ref={stage}
      aria-label={label}
      aria-roledescription="carousel"
      className={cn(
        "@container relative w-full overflow-hidden [--ink:hsl(var(--tone)_32%)] dark:[--ink:hsl(var(--tone)_74%)]",
        className,
      )}
      style={
        {
          "--tone": tone ?? PLAIN,
          ...(accent && { "--ink": accent }),
          ...style,
        } as React.CSSProperties
      }
      onPointerEnter={(event) => {
        fan.current.watched = event.pointerType === "mouse";
      }}
      onPointerLeave={() => {
        fan.current.watched = false;
      }}
      {...props}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the covers inside are the buttons, this only listens for their keys */}
      <div
        data-fan
        className="flex h-full min-h-[26rem] select-none flex-col items-center justify-center gap-6 py-10"
        style={
          { "--cover": `min(${size}px, max(min(14.5rem, 72cqw), 30cqw))` } as React.CSSProperties
        }
        onKeyDown={steer}
      >
        <ul
          ref={list}
          aria-label="Covers"
          className="relative h-(--cover) w-full cursor-grab touch-pan-y touch-pinch-zoom active:cursor-grabbing"
          style={{ perspective: "calc(var(--cover) * 2.8)", perspectiveOrigin: "50% 85%" }}
          onPointerDown={(event) =>
            grab(event, (event.currentTarget.clientHeight || size) * Math.max(0.2, spread + 0.06))
          }
          {...handlers}
        >
          {covers.map(({ id, index, title, artist, src, alt, href }) => {
            const chosen = index === slot;
            const Tag = !record && href ? "a" : "button";
            const name = artist ? `${title}, ${artist}` : title;
            return (
              <li
                key={id}
                data-slot={index}
                aria-hidden={Math.floor(index / count) !== Math.floor(slot / count) || undefined}
                className="group absolute top-0 left-[calc(50%-var(--cover)/2)] size-(--cover) origin-bottom"
                style={{ visibility: index ? "hidden" : "visible" }}
                onPointerEnter={() => {
                  if (!chosen) return;
                  fan.current.pointed = true;
                  wake.current?.();
                }}
                onPointerLeave={() => {
                  fan.current.pointed = false;
                  wake.current?.();
                }}
              >
                {record && (
                  <div
                    data-record
                    aria-hidden="true"
                    className="invisible absolute top-1/2 left-1/2 rounded-full shadow-[0_10px_30px_rgb(0_0_0/0.45)]"
                    style={{
                      width: `${RECORD * 100}%`,
                      height: `${RECORD * 100}%`,
                      margin: `${RECORD * -50}%`,
                      backgroundColor: vinyl,
                    }}
                  >
                    <div data-face className="absolute inset-0 rounded-full">
                      <span
                        className="absolute inset-[1.5%] rounded-full"
                        style={{
                          backgroundImage:
                            "repeating-radial-gradient(circle, rgb(255 255 255 / 0.035) 0 0.5px, transparent 0.5px 2.5px), radial-gradient(circle closest-side, transparent 47.6%, rgb(255 255 255 / 0.09) 48% 48.4%, transparent 48.8% 61.6%, rgb(255 255 255 / 0.09) 62% 62.4%, transparent 62.8% 77.6%, rgb(255 255 255 / 0.09) 78% 78.4%, transparent 78.8% 95.6%, rgb(255 255 255 / 0.12) 96% 96.4%, transparent 97%)",
                        }}
                      />
                      <img
                        src={src}
                        alt=""
                        draggable={false}
                        className="absolute inset-[33%] size-[34%] max-w-none rounded-full object-cover"
                      />
                      <span className="absolute inset-[48.4%] rounded-full bg-neutral-950 ring-1 ring-white/25" />
                    </div>
                    <span
                      className="absolute inset-0 rounded-full mask-[radial-gradient(circle_closest-side,transparent_34%,#000_34.5%)]"
                      style={{
                        backgroundImage:
                          "conic-gradient(from 20deg, transparent 0 4%, rgb(255 255 255 / 0.2) 10%, transparent 17% 52%, rgb(255 255 255 / 0.13) 60%, transparent 68%)",
                      }}
                    />
                  </div>
                )}
                <Tag
                  {...(Tag === "a" ? { href } : { type: "button" as const })}
                  draggable={false}
                  tabIndex={chosen ? 0 : -1}
                  aria-label={!record || !chosen ? name : `${spinning ? "Stop" : "Play"} ${name}`}
                  aria-current={chosen || undefined}
                  className="absolute inset-0 cursor-pointer overflow-hidden rounded-[14px] bg-muted shadow-[0_14px_32px_rgb(0_0_0/0.22)] dark:shadow-[0_18px_40px_rgb(0_0_0/0.45)] outline-offset-4 outline-ring focus-visible:outline-2"
                  onClick={(event: React.MouseEvent) => press(event, index)}
                >
                  <img
                    src={src}
                    alt={alt ?? ""}
                    draggable={false}
                    className="size-full object-cover"
                  />
                  <span className="absolute inset-0" style={{ opacity: "var(--dim, 0)" }}>
                    <span className="absolute inset-0 bg-background transition-opacity duration-300 group-hover:opacity-0" />
                  </span>
                </Tag>
              </li>
            );
          })}
        </ul>

        <div ref={caption} aria-hidden="true" className="max-w-full px-6 text-center">
          <p className="truncate font-semibold text-foreground text-lg leading-tight">
            {named.title}
          </p>
          <p className="mt-1 min-h-5 truncate text-muted-foreground text-sm">{named.artist}</p>
        </div>

        <div className="flex w-[min(26rem,92%)] items-center">
          <button
            type="button"
            aria-label="Previous"
            className={step}
            disabled={!loop && slot === 0}
            onClick={() => go(fan.current.target - 1)}
          >
            <Icon path="m14.5 7-5 5 5 5" />
          </button>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: an extra way to scrub, the arrows and keys do the same */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: the arrows and keys do the same */}
          <div
            ref={ruler}
            className="relative h-11 min-w-0 flex-1 cursor-ew-resize touch-pan-y"
            onPointerDown={(event) => grab(event, MARK)}
            {...handlers}
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              const far = event.clientX - box.left - box.width / 2;
              if (Math.abs(far) < MARK * 1.4) return;
              go(fan.current.target + Math.round(far / MARK) - Math.sign(far));
            }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden mask-[linear-gradient(90deg,transparent,#000_35%_65%,transparent)]"
            >
              {Array.from({ length: MARKS * 2 + 1 }, (_, index) => `mark ${index}`).map((id) => (
                <span
                  key={id}
                  data-mark
                  className="absolute top-1/2 left-1/2 -mt-[5px] h-2.5 w-px bg-muted-foreground"
                />
              ))}
            </div>
            {record ? (
              <button
                type="button"
                aria-label={spinning ? "Stop the record" : "Play the record"}
                className="absolute top-1/2 left-1/2 grid size-[42px] -translate-1/2 cursor-pointer place-items-center rounded-full bg-[color-mix(in_oklab,var(--ink)_24%,var(--color-background))] text-(--ink) outline-offset-2 outline-ring transition-[background-color,color,scale] duration-300 hover:bg-[color-mix(in_oklab,var(--ink)_34%,var(--color-background))] focus-visible:outline-2 active:scale-95"
                onClick={(event) => {
                  event.stopPropagation();
                  spin(!spinning);
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
                  <path
                    d={
                      spinning
                        ? "M7 5.5h3.4v13H7zM13.6 5.5H17v13h-3.4z"
                        : "M7.5 5.6v12.8c0 .8.9 1.3 1.6.8l9.2-6.4c.6-.4.6-1.2 0-1.6L9.1 4.8c-.7-.5-1.6 0-1.6.8z"
                    }
                  />
                </svg>
              </button>
            ) : (
              <span className="pointer-events-none absolute top-1/2 left-1/2 h-5 w-0.5 -translate-1/2 rounded-full bg-(--ink) transition-colors duration-300" />
            )}
          </div>
          <button
            type="button"
            aria-label="Next"
            className={step}
            disabled={!loop && slot === slots - 1}
            onClick={() => go(fan.current.target + 1)}
          >
            <Icon path="m9.5 7 5 5-5 5" />
          </button>
        </div>
      </div>

      {every > 0 && (
        <button
          type="button"
          aria-label={moving ? "Stop moving on" : "Move on by itself"}
          className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full text-muted-foreground opacity-60 -outline-offset-2 outline-ring transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2"
          onClick={() => setMoving(!moving)}
        >
          <Icon path={moving ? "M9.5 7v10M14.5 7v10" : "M9 6.5v11l8.5-5.5z"} />
        </button>
      )}
      <span className="sr-only" aria-live={moving ? "off" : "polite"}>
        {`${at + 1} of ${count}: ${now.title}`}
      </span>
    </section>
  );
}

function Icon({ path }: { path: string }) {
  return (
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
      <path d={path} />
    </svg>
  );
}
