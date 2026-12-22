"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BillboardPoster {
  text: string;
  /** The color of the poster. */
  background?: string;
  /** The color of the words. */
  color?: string;
}

const PAPER = [
  { background: "#f4efe6", color: "#171717" },
  { background: "#f97316", color: "#171717" },
  { background: "#1e3a8a", color: "#f8fafc" },
  { background: "#facc15", color: "#171717" },
];

const EVEN = "grid place-items-center px-[7%] py-[0.7em] text-center text-balance";

interface Slat {
  node: HTMLElement;
  faces: {
    node: HTMLElement;
    paper: HTMLElement;
    shade: HTMLElement;
    shows: number;
    text?: string;
  }[];
  /** How many posters it has turned past. Between two whole numbers it is turning. */
  turn: number;
  speed: number;
  goal: number;
  /** Goals it will take over at a later time, so a turn runs across the board as a wave. */
  due: { at: number; goal: number }[];
  peek: number;
}

export interface BillboardProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The posters: words, or words with their own colors. */
  posters: (string | BillboardPoster)[];
  /** The tag around the words. */
  as?: "p" | "h1" | "h2" | "h3";
  /** Seconds until the next poster. With 0 it only turns when someone presses it. */
  every?: number;
  /** How much the slats sway by themselves, from 0 to 1. */
  idle?: number;
  /** How far around the pointer slats start to turn, in pixels. */
  reach?: number;
}

/** A billboard of three-sided slats that turn to show the next poster. */
export function Billboard({
  posters,
  as: Tag = "p",
  every = 4,
  idle = 0.6,
  reach = 150,
  className,
  onClick,
  ...props
}: BillboardProps) {
  const root = React.useRef<HTMLElement>(null);
  const board = React.useRef<HTMLDivElement>(null);
  const turnFrom = React.useRef<((x: number) => void) | undefined>(undefined);
  const [count, setCount] = React.useState(0);
  const [still, setStill] = React.useState(true);
  const [plain, setPlain] = React.useState(0);
  const papers = posters.map((poster, index) => ({
    ...PAPER[index % PAPER.length],
    ...(typeof poster === "string" ? { text: poster } : poster),
  }));
  const settings = React.useRef({ papers, every, idle, reach });
  settings.current = { papers, every, idle, reach };

  React.useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    const box = root.current;
    if (!box || still) {
      setCount(0);
      return;
    }
    const measure = () => {
      setCount(Math.max(7, Math.min(36, Math.round(box.clientWidth / 34))));
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(box);
    return () => sizes.disconnect();
  }, [still]);

  React.useEffect(() => {
    const box = root.current;
    const panel = board.current;
    if (!box || !panel || !count) return;
    const slats: Slat[] = Array.from(panel.children, (child) => ({
      node: child as HTMLElement,
      faces: Array.from(child.children, (face) => ({
        node: face as HTMLElement,
        paper: face.children[0] as HTMLElement,
        shade: face.children[1] as HTMLElement,
        shows: -1,
      })),
      turn: 0,
      speed: 0,
      goal: 0,
      due: [],
      peek: 0,
    }));
    let goal = Number(box.dataset.turn ?? 0);
    for (const slat of slats) {
      slat.turn = goal;
      slat.goal = goal;
    }
    let time = 0;
    let wait = settings.current.every;
    let pointer: { x: number; y: number } | undefined;
    let leanX = 0;
    let leanY = 0;
    let before = 0;
    let frame = 0;
    let visible = false;

    const next = (from: number) => {
      const { papers, every } = settings.current;
      if (papers.length < 2) return;
      goal += 1;
      box.dataset.turn = String(goal);
      wait = every;
      const wide = box.clientWidth / slats.length;
      slats.forEach((slat, index) => {
        const far = Math.abs((index + 0.5) * wide - from);
        slat.due.push({ at: time + far / 620 + Math.random() * 0.03, goal });
      });
    };

    const draw = (now: number) => {
      const passed = Math.min(0.034, Math.max(0, (now - before) / 1000));
      before = now;
      time += passed;
      const { papers, every, idle, reach } = settings.current;
      if (every > 0 && !pointer) {
        wait -= passed;
        if (wait <= 0) next(goal % 2 ? box.clientWidth : 0);
      }
      const wide = panel.clientWidth / slats.length;
      panel.style.setProperty("--deep", `${(wide * 0.2887).toFixed(2)}px`);
      const high = box.clientHeight;
      const gust = 0.55 + 0.45 * Math.sin(time * 0.37);

      slats.forEach((slat, index) => {
        while (slat.due[0] && slat.due[0].at <= time) slat.goal = slat.due.shift()?.goal ?? goal;
        const middle = (index + 0.5) * wide;
        let peek = 0;
        if (pointer && papers.length > 1) {
          const near = Math.max(0, 1 - Math.abs(middle - pointer.x) / reach);
          peek = near * near * (3 - 2 * near) * 0.5;
        }
        slat.peek += (peek - slat.peek) * Math.min(1, passed * 9);
        for (let part = 0; part < 2; part += 1) {
          const half = passed / 2;
          slat.speed += ((slat.goal - slat.turn) * 62 - slat.speed * 9.5) * half;
          slat.turn += slat.speed * half;
        }
        const sway =
          (Math.sin(time * 1.5 - index * 0.42) + 0.5 * Math.sin(time * 2.7 + index * 0.9)) *
          0.045 *
          idle *
          gust;
        const at = slat.turn + slat.peek + sway;
        slat.node.style.transform = `translateZ(${(-wide * 0.2887).toFixed(2)}px) rotateY(${(-at * 120).toFixed(2)}deg)`;
        const closest = Math.round(at);
        for (let step = -1; step <= 1; step += 1) {
          const shows = closest + step;
          const face = slat.faces[((shows % 3) + 3) % 3];
          if (!face) continue;
          const paper = papers[((shows % papers.length) + papers.length) % papers.length];
          if (face.shows !== shows || face.text !== paper?.text) {
            face.shows = shows;
            face.text = paper?.text;
            face.paper.dataset.text = paper?.text ?? "";
            face.paper.style.background = paper?.background ?? "";
            face.paper.style.color = paper?.color ?? "";
          }
          const angle = (shows - at) * 120;
          const dark = Math.min(1, Math.abs(angle) / 85);
          face.shade.style.opacity = (dark * (angle > 0 ? 0.78 : 0.5)).toFixed(3);
        }
      });

      const wantX = pointer ? (pointer.x / box.clientWidth - 0.5) * 9 : 0;
      const wantY = pointer ? (pointer.y / high - 0.5) * -7 : 0;
      leanX += (wantX - leanX) * Math.min(1, passed * 5);
      leanY += (wantY - leanY) * Math.min(1, passed * 5);
      const drift = Math.sin(time * 0.6) * 1.2 * idle;
      panel.style.transform = `rotateX(${leanY.toFixed(2)}deg) rotateY(${(leanX + drift).toFixed(2)}deg)`;

      const busy =
        idle > 0 ||
        (every > 0 && papers.length > 1) ||
        pointer ||
        Math.abs(leanX) + Math.abs(leanY) > 0.02 ||
        slats.some(
          (slat) =>
            slat.due.length ||
            slat.peek > 0.0005 ||
            Math.abs(slat.goal - slat.turn) + Math.abs(slat.speed) > 0.0005,
        );
      frame = visible && busy ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (frame || !visible) return;
      before = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const area = box.getBoundingClientRect();
      pointer = { x: event.clientX - area.left, y: event.clientY - area.top };
      start();
    };
    const leave = () => {
      pointer = undefined;
    };
    turnFrom.current = (x) => {
      next(x);
      start();
    };
    draw(performance.now());
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      start();
    });
    sight.observe(box);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      turnFrom.current = undefined;
      sight.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, [count]);

  const shown = papers[plain % Math.max(1, papers.length)];
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a press only skips ahead; screen readers get every poster as text
    // biome-ignore lint/a11y/useKeyWithClickEvents: see above
    <section
      ref={root}
      className={cn(
        "relative grid w-full cursor-pointer select-none overflow-hidden rounded-xl bg-neutral-950 text-5xl leading-none font-black tracking-tight [perspective:1100px]",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (still) setPlain((now) => now + 1);
        else turnFrom.current?.(event.clientX - event.currentTarget.getBoundingClientRect().left);
      }}
      {...props}
    >
      <Tag className="sr-only">{papers.map(({ text }) => text).join(" ")}</Tag>
      {papers.map(({ text }, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: posters keep their order
          key={index}
          aria-hidden
          data-text={text}
          className={cn(EVEN, "invisible col-start-1 row-start-1 before:content-[attr(data-text)]")}
        />
      ))}
      {count === 0 && (
        <span
          aria-hidden
          data-text={shown?.text}
          className={cn(EVEN, "absolute inset-0 before:content-[attr(data-text)]")}
          style={{ background: shown?.background, color: shown?.color }}
        />
      )}
      <div ref={board} aria-hidden className="absolute inset-[2.5%] [transform-style:preserve-3d]">
        {Array.from({ length: count }, (_, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: slats keep their order
            key={index}
            className="absolute inset-y-0 [transform-style:preserve-3d]"
            style={{ left: `${(index / count) * 100}%`, width: `calc(${100 / count}% + 0.4px)` }}
          >
            {[0, 1, 2].map((side) => (
              <div
                key={side}
                className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
                style={{ transform: `rotateY(${side * 120}deg) translateZ(var(--deep))` }}
              >
                <span
                  className={cn(EVEN, "absolute inset-y-0 before:content-[attr(data-text)]")}
                  style={{ width: `${count * 100}%`, left: `${index * -100}%` }}
                />
                <span className="absolute inset-0 bg-black shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.5)]" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
