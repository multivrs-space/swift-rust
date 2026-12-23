"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface LinePhoto {
  src: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  /** A few words under the photo. */
  title?: string;
  /** Makes the photo a link, instead of opening it. */
  href?: string;
}

interface Hung {
  angle: number;
  speed: number;
  /** How far the paper leans back in the wind. */
  lean: number;
  /** How much the photo pulls the line down. */
  weight: number;
  pull: number;
}

interface Row {
  offset: number;
  speed: number;
  before: number;
  /** How far the line still has to glide to show a focused photo. */
  glide: number;
  hung: Hung[];
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;
const limit = (value: number, most: number) => Math.max(-most, Math.min(most, value));

export interface PhotoLineProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** What the photos are, for screen readers. */
  label: string;
  /** The photos, in order. A short list goes along the line more than once. */
  photos: LinePhoto[];
  /** How many lines the photos hang on. */
  rows?: number;
  /** How fast the lines move, in pixels per second. */
  speed?: number;
  /** How strong the wind is, from 0 to 2. */
  wind?: number;
}

/** Photos pegged to washing lines. They sway in the wind, and a pressed photo comes off its peg. */
export function PhotoLine({
  label,
  photos,
  rows = 2,
  speed = 16,
  wind = 1,
  className,
  style,
  onClickCapture,
  ...props
}: PhotoLineProps) {
  const root = React.useRef<HTMLElement>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const large = React.useRef<HTMLDivElement>(null);
  const lines = React.useRef<Row[]>([]);
  const hovered = React.useRef<Element | null>(null);
  const moved = React.useRef(false);
  const [wide, setWide] = React.useState(0);
  const [open, setOpen] = React.useState<{ id: string; photo: LinePhoto }>();
  const [moving, setMoving] = React.useState(speed !== 0 || wind > 0);

  const size = wide ? Math.round(Math.max(116, Math.min(168, wide * 0.2))) : 150;
  const space = Math.round(size * 1.28);
  const settings = React.useRef({ speed, wind, moving, size, space, open: "" });
  settings.current = { speed, wind, moving, size, space, open: open?.id ?? "" };

  const count = Math.max(1, Math.min(Math.floor(rows), photos.length));
  const groups = Array.from({ length: count }, (_, row) => {
    const own = photos.filter((_, index) => index % count === row);
    const copies = Math.max(1, Math.ceil((wide / space + 2) / Math.max(1, own.length)));
    return {
      id: `line ${row}`,
      slots: Array.from({ length: copies }, (_, copy) =>
        own.map((photo, index) => ({ photo, copy, id: `${row} ${copy} ${index}` })),
      ).flat(),
    };
  });

  React.useEffect(() => {
    const area = root.current;
    if (!area) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) setMoving(false);
    let pointer: { x: number; y: number; speed: number; time: number } | undefined;
    let drag: { row: number; x: number; from: number; held: boolean } | undefined;
    let frame = 0;
    let last = 0;
    let time = Math.random() * 20;
    let visible = false;
    let width = area.clientWidth;
    let tops: number[] = [];

    const draw = (now: number) => {
      const passed = Math.min(0.034, Math.max(0.001, (now - last) / 1000));
      last = now;
      const { speed, wind, moving, size, space, open } = settings.current;
      const blows = moving && !calm.matches;
      if (blows) time += passed;
      const stops = Boolean(open || hovered.current || area.querySelector("li :focus-visible"));
      if (pointer) pointer.speed *= Math.exp(-passed * 7);

      const all = [...area.querySelectorAll<HTMLElement>("[data-line]")];
      all.forEach((line, index) => {
        const items = [...line.querySelectorAll<HTMLElement>("li")];
        const total = items.length * space;
        let row = lines.current[index];
        if (!row) {
          row = { offset: index * space * 0.5, speed: 0, before: 0, glide: 0, hung: [] };
          lines.current[index] = row;
        }
        const held = drag?.held && drag.row === index;
        const aim = blows && !stops ? speed * (index % 2 ? 1 : -1) : 0;
        if (held) row.speed *= Math.exp(-passed * 10);
        else {
          row.speed += (aim - row.speed) * (1 - Math.exp(-passed * 2.6));
          row.offset += row.speed * passed;
        }
        const step = row.glide * (calm.matches ? 1 : 1 - Math.exp(-passed * 7));
        row.offset += step;
        row.glide -= step;
        const jerk = limit((row.speed - row.before) / passed, 2400);
        row.before = row.speed;

        const top = tops[index] ?? 0;
        const points: [number, number][] = [];
        items.forEach((item, at) => {
          let one = row.hung[at];
          if (!one) {
            const angle = calm.matches ? 0 : (Math.random() - 0.5) * 0.7;
            one = { angle, speed: 0, lean: 0, weight: 1, pull: 0 };
            row.hung[at] = one;
          }
          const x = wrap(at * space + row.offset + space, total) - space / 2;
          const over = hovered.current === item;
          const heavy = item.dataset.id === open ? 0 : over ? 1.9 : 1;
          one.pull += ((heavy - one.weight) * 170 - one.pull * 11) * passed;
          one.weight += one.pull * passed;
          const part = Math.max(0, Math.min(1, x / width));
          const ripple = blows ? Math.sin(x * 0.009 + time * 1.3 + index) * 3 * wind : 0;
          const y = 16 + 88 * part * (1 - part) + ripple + one.weight * 7;

          let push = 0;
          if (blows) {
            const gust = Math.max(0, Math.sin(time * 0.6 - x * 0.0025 + index * 1.7)) ** 3;
            push += wind * (Math.sin(time * 2.1 - x * 0.006 + at) * 1.1 + gust * 3.2);
          }
          if (pointer && !calm.matches) {
            const far = Math.hypot(pointer.x - x, pointer.y - top - y - size * 0.6);
            push += limit(pointer.speed * 0.03, 34) * Math.max(0, 1 - far / 210);
          }
          if (calm.matches) one.angle = one.speed = one.lean = 0;
          else {
            const stiff = over ? 60 : 24;
            const swing = -push - stiff * Math.sin(one.angle) - (over ? 7 : 1.7) * one.speed;
            one.speed += (swing + jerk * 0.006) * passed;
            one.angle = limit(one.angle + one.speed * passed, 1.1);
            one.lean += (limit(push * 5, 34) - one.lean) * (1 - Math.exp(-passed * 5));
          }
          item.style.transform = `translate(${(x - size / 2).toFixed(2)}px, ${y.toFixed(2)}px) rotate(${one.angle.toFixed(4)}rad)`;
          const card = item.querySelector<HTMLElement>("[data-card]");
          if (card) card.style.transform = `rotateX(${one.lean.toFixed(2)}deg)`;
          points.push([x, y]);
        });
        points.sort(([a], [b]) => a - b);
        line
          .querySelector("path")
          ?.setAttribute(
            "d",
            `M-20 10 ${points.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")} L${width + 20} 10`,
          );
      });
      frame = visible ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const find = (event: PointerEvent) => {
      const box = area.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const move = (event: PointerEvent) => {
      const spot = find(event);
      const passed = pointer ? Math.max(8, event.timeStamp - pointer.time) / 1000 : 1;
      const now = pointer ? limit((spot.x - pointer.x) / passed, 1800) : 0;
      pointer = {
        ...spot,
        speed: pointer ? pointer.speed * 0.6 + now * 0.4 : 0,
        time: event.timeStamp,
      };
      hovered.current =
        event.pointerType === "mouse" && event.target instanceof Element && !drag?.held
          ? event.target.closest("li")
          : null;
      const row = drag && lines.current[drag.row];
      if (!drag || !row) return;
      if (!drag.held) {
        if (Math.abs(event.clientX - drag.x) < 7) return;
        drag.held = true;
        moved.current = true;
        area.setPointerCapture(event.pointerId);
      }
      row.glide = 0;
      row.offset = drag.from + event.clientX - drag.x;
      row.speed = now;
    };
    const down = (event: PointerEvent) => {
      moved.current = false;
      const line = event.target instanceof Element && event.target.closest("[data-line]");
      if (event.button || !line) return;
      const row = [...area.querySelectorAll("[data-line]")].indexOf(line);
      drag = { row, x: event.clientX, from: lines.current[row]?.offset ?? 0, held: false };
    };
    const drop = () => {
      drag = undefined;
    };
    const leave = () => {
      pointer = undefined;
      hovered.current = null;
    };
    const focus = (event: FocusEvent) => {
      if (!(event.target instanceof Element) || !event.target.matches(":focus-visible")) return;
      const item = event.target.closest("li");
      const line = event.target.closest("[data-line]");
      if (!item || !line) return;
      const index = [...area.querySelectorAll("[data-line]")].indexOf(line);
      const row = lines.current[index];
      const items = [...line.querySelectorAll("li")];
      if (!row) return;
      const { space } = settings.current;
      const x = wrap(items.indexOf(item) * space + row.offset + space, items.length * space);
      row.glide = area.clientWidth / 2 - x + space / 2;
    };

    const sizes = new ResizeObserver(() => {
      width = area.clientWidth;
      tops = [...area.querySelectorAll<HTMLElement>("[data-line]")].map((line) => line.offsetTop);
      setWide(width);
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    const changed = () => {
      if (calm.matches) setMoving(false);
    };
    sizes.observe(area);
    sight.observe(area);
    calm.addEventListener("change", changed);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointerup", drop);
    area.addEventListener("pointercancel", drop);
    area.addEventListener("pointerleave", leave);
    area.addEventListener("focusin", focus);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      calm.removeEventListener("change", changed);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointerup", drop);
      area.removeEventListener("pointercancel", drop);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("focusin", focus);
    };
  }, []);

  /** Where the large photo has to be to lie exactly on the one on the line. */
  const home = React.useCallback((id: string) => {
    const card = root.current?.querySelector(`li[data-id="${id}"] [data-card]`);
    const place = large.current?.getBoundingClientRect();
    const from = card?.getBoundingClientRect();
    if (!from || !place) return "scale(0.6)";
    const x = from.left + from.width / 2 - place.left - place.width / 2;
    const y = from.top + from.height / 2 - place.top - place.height / 2;
    return `translate(${x}px, ${y}px) scale(${from.width / place.width})`;
  }, []);

  React.useLayoutEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    hovered.current = null;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    large.current?.animate(
      [
        { transform: `${home(open.id)} rotate(0deg)` },
        { transform: "translate(0, -10px) scale(1.03) rotate(-2.5deg)", offset: 0.7 },
        { transform: "none" },
      ],
      { duration: 620, easing: "cubic-bezier(0.3,0,0.2,1)" },
    );
  }, [open, home]);

  const close = async () => {
    if (!open || !dialog.current?.open) return;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const back = large.current?.animate([{ transform: "none" }, { transform: home(open.id) }], {
        duration: 320,
        easing: "cubic-bezier(0.5,0,0.7,0.6)",
        fill: "forwards",
      });
      await back?.finished.catch(() => undefined);
      back?.cancel();
    }
    dialog.current?.close();
  };

  return (
    <section
      ref={root}
      aria-label={label}
      className={cn(
        "relative w-full touch-pan-y select-none overflow-clip pb-12 text-left",
        className,
      )}
      style={{ "--photo": `${size}px`, ...style } as React.CSSProperties}
      {...props}
      onClickCapture={(event) => {
        onClickCapture?.(event);
        const dragged = moved.current && event.detail > 0;
        moved.current = false;
        if (!dragged) return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <div className="mask-[linear-gradient(90deg,transparent_2px,black_7%_93%,transparent_calc(100%-2px))] mask-no-repeat">
        {groups.map(({ id, slots }) => (
          <div
            key={id}
            data-line=""
            className="relative cursor-grab active:cursor-grabbing"
            style={{ height: "calc(var(--photo) * 1.24 + 62px)" }}
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full overflow-visible text-foreground/45"
            >
              <path fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            <ul>
              {slots.map(({ photo, copy, id }, index) => {
                const Press = photo.href ? "a" : "button";
                return (
                  <li
                    key={id}
                    data-id={id}
                    aria-hidden={copy > 0 || undefined}
                    className="absolute top-0 left-0 w-(--photo) origin-top"
                    style={{ transform: `translate(${index * 192}px, 34px)` }}
                  >
                    <Press
                      {...(photo.href ? { href: photo.href } : { type: "button" as const })}
                      tabIndex={copy > 0 ? -1 : undefined}
                      draggable={false}
                      className={cn(
                        "block w-full rounded-[3px] outline-offset-4 outline-ring perspective-[600px] focus-visible:outline-2",
                        open?.id === id && "opacity-0",
                      )}
                      onClick={photo.href ? undefined : () => setOpen({ id, photo })}
                    >
                      <span
                        data-card=""
                        className="block origin-top rounded-[3px] bg-[#fbfaf6] p-[5%] pb-0 text-neutral-900 shadow-[0_10px_22px_-8px_rgb(0_0_0/0.55),0_1px_2px_rgb(0_0_0/0.25)]"
                      >
                        <Print photo={photo} />
                      </span>
                    </Press>
                    <Peg />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {(speed !== 0 || wind > 0) && (
        <button
          type="button"
          aria-label={moving ? "Stop the wind" : "Start the wind"}
          className="absolute right-3 bottom-1 grid size-9 place-items-center rounded-full text-muted-foreground outline-offset-2 outline-ring transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2"
          onClick={() => setMoving(!moving)}
        >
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
            <path d={moving ? "M9.5 7v10M14.5 7v10" : "M9 6.5v11l8.5-5.5z"} />
          </svg>
        </button>
      )}

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes it through onCancel */}
      <dialog
        ref={dialog}
        aria-label={open?.photo.title ?? open?.photo.alt}
        className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/70"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => setOpen(undefined)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {open && (
          <div
            ref={large}
            className="relative w-[min(86vw,62vh,30rem)] rounded-[6px] bg-[#fbfaf6] p-[min(4.3vw,1.5rem)] pb-0 text-neutral-900 shadow-2xl"
          >
            <Print photo={open.photo} large />
            <button
              type="button"
              aria-label="Close"
              className="absolute -top-3 -right-3 grid size-10 place-items-center rounded-full bg-neutral-900 text-white shadow-lg outline-offset-2 outline-white focus-visible:outline-2"
              onClick={close}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="m7 7 10 10M17 7 7 17" />
              </svg>
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}

function Print({ photo, large = false }: { photo: LinePhoto; large?: boolean }) {
  return (
    <>
      <img
        src={photo.src}
        alt={photo.alt}
        draggable={false}
        className="block aspect-square w-full rounded-[1px] bg-neutral-300 object-cover"
      />
      <span
        className={cn(
          "flex items-center justify-center truncate font-medium",
          large ? "h-16 text-lg" : "h-[calc(var(--photo)*0.19)] text-xs",
        )}
      >
        {photo.title}
      </span>
    </>
  );
}

function Peg() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -top-3 left-1/2 -ml-1.25 block h-7 w-2.5 rounded-[2px] bg-linear-to-r from-[#e6c48f] from-45% via-[#8d6a3b] via-50% to-[#d2aa6d] to-55% shadow-[0_2px_3px_rgb(0_0_0/0.4)]"
    >
      <span className="absolute inset-x-[-1px] top-2.5 h-1 rounded-full bg-neutral-400" />
    </span>
  );
}
