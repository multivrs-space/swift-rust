"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface Letter {
  node: HTMLElement;
  x: number;
  y: number;
  dx: number;
  dy: number;
  turn: number;
  vx: number;
  vy: number;
  vturn: number;
}

interface Ring {
  x: number;
  y: number;
  radius: number;
  power: number;
}

const STEP = 1 / 120;
const RING_SPEED = 900;
/** Scripts whose letters join up. Their words move in one piece. */
const JOINED =
  /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}]/u;

function pieces(word: string) {
  if (JOINED.test(word)) return [word];
  return Array.from(new Intl.Segmenter().segment(word), ({ segment }) => segment);
}

export interface TextWakeProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The words. */
  children: string;
  /** The tag around the words. */
  as?: "span" | "p" | "h1" | "h2" | "h3";
  /** How far from the pointer letters still move, in pixels. */
  reach?: number;
  /** How hard letters are pushed. 1 is normal. */
  strength?: number;
  /** Sends one ring through the words when they first come into view. */
  intro?: boolean;
}

/** Words that move like water. The pointer pushes letters along, and a press sends out a ring. */
export function TextWake({
  children,
  as: Tag = "span",
  reach = 90,
  strength = 1,
  intro = true,
  className,
  ...props
}: TextWakeProps) {
  const root = React.useRef<HTMLElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: new words have new letters to measure
  React.useEffect(() => {
    const box = root.current;
    if (!box) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const letters: Letter[] = Array.from(
      box.querySelectorAll<HTMLElement>("[data-letter]"),
      (node) => ({ node, x: 0, y: 0, dx: 0, dy: 0, turn: 0, vx: 0, vy: 0, vturn: 0 }),
    );
    let rings: Ring[] = [];
    let pointer: { x: number; y: number } | undefined;
    let frame = 0;
    let before = 0;
    let left = 0;
    let greeted = !intro;
    let most = 40;

    const measure = () => {
      most = Number.parseFloat(getComputedStyle(box).fontSize) * 0.7;
      for (const letter of letters) {
        letter.x = letter.node.offsetLeft + letter.node.offsetWidth / 2;
        letter.y = letter.node.offsetTop + letter.node.offsetHeight / 2;
      }
    };

    const step = () => {
      for (const ring of rings) {
        const from = ring.radius;
        ring.radius += RING_SPEED * STEP;
        for (const letter of letters) {
          const x = letter.x - ring.x;
          const y = letter.y - ring.y;
          const far = Math.hypot(x, y);
          if (far < from || far >= ring.radius) continue;
          const push = (ring.power * most * 9) / (1 + far / 320);
          letter.vx += (x / (far || 1)) * push * 0.5;
          letter.vy += (y / (far || 1)) * push * 0.5 - push;
          letter.vturn += Math.sign(x) * ring.power * 60;
        }
      }
      let moving = false;
      for (const letter of letters) {
        letter.vx += (-190 * letter.dx - 11 * letter.vx) * STEP;
        letter.vy += (-190 * letter.dy - 11 * letter.vy) * STEP;
        letter.vturn += (-190 * letter.turn - 11 * letter.vturn) * STEP;
        letter.dx += letter.vx * STEP;
        letter.dy += letter.vy * STEP;
        letter.turn += letter.vturn * STEP;
        const far = Math.hypot(letter.dx, letter.dy);
        if (far > most) {
          letter.dx *= most / far;
          letter.dy *= most / far;
        }
        letter.turn = Math.max(-35, Math.min(35, letter.turn));
        if (far + Math.abs(letter.turn) > 0.1 || Math.hypot(letter.vx, letter.vy) > 2)
          moving = true;
      }
      const end = box.offsetWidth + box.offsetHeight;
      rings = rings.filter((ring) => ring.radius < end);
      return moving || rings.length > 0;
    };

    const draw = (now: number) => {
      left += Math.min(0.05, (now - before) / 1000);
      before = now;
      let moving = true;
      while (left >= STEP && moving) {
        moving = step();
        left -= STEP;
      }
      for (const letter of letters) {
        letter.node.style.transform = moving
          ? `translate(${letter.dx.toFixed(2)}px, ${letter.dy.toFixed(2)}px) rotate(${letter.turn.toFixed(2)}deg)`
          : "";
      }
      frame = moving ? requestAnimationFrame(draw) : 0;
    };

    const start = () => {
      if (frame) return;
      before = performance.now();
      left = 0;
      frame = requestAnimationFrame(draw);
    };

    const ring = (x: number, y: number, power: number) => {
      if (still.matches) return;
      rings.push({ x, y, radius: 0, power: power * strength });
      start();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.buttons || still.matches) {
        pointer = undefined;
        return;
      }
      const area = box.getBoundingClientRect();
      const x = event.clientX - area.left;
      const y = event.clientY - area.top;
      const last = pointer;
      pointer = { x, y };
      if (x < -reach || y < -reach || x > area.width + reach || y > area.height + reach) return;
      if (!last) return;
      const alongX = x - last.x;
      const alongY = y - last.y;
      const length = Math.hypot(alongX, alongY);
      if (!length) return;
      for (const letter of letters) {
        const part = Math.max(
          0,
          Math.min(1, ((letter.x - last.x) * alongX + (letter.y - last.y) * alongY) / length ** 2),
        );
        const offX = letter.x - (last.x + alongX * part);
        const offY = letter.y - (last.y + alongY * part);
        const near = 1 - Math.hypot(offX, offY) / reach;
        if (near <= 0) continue;
        const push = near * near * strength * 9;
        letter.vx += Math.max(-60, Math.min(60, alongX)) * push;
        letter.vy += Math.max(-60, Math.min(60, alongY)) * push;
        letter.vturn += ((offX * alongY - offY * alongX) / length) * near * strength * 0.9;
      }
      start();
    };

    const press = (event: PointerEvent) => {
      const area = box.getBoundingClientRect();
      ring(event.clientX - area.left, event.clientY - area.top, 1);
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(box);
    document.fonts?.ready.then(measure);

    const sight = new IntersectionObserver(
      ([entry]) => {
        document.removeEventListener("pointermove", move);
        pointer = undefined;
        if (!entry?.isIntersecting) return;
        document.addEventListener("pointermove", move, { passive: true });
        if (greeted) return;
        greeted = true;
        measure();
        ring(0, box.offsetHeight / 2, 0.6);
      },
      { threshold: 0.4 },
    );
    sight.observe(box);
    box.addEventListener("pointerdown", press);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("pointermove", move);
      box.removeEventListener("pointerdown", press);
      for (const letter of letters) letter.node.style.transform = "";
    };
  }, [children, reach, strength, intro]);

  let count = 0;
  return (
    <Tag
      ref={root as React.RefObject<never>}
      className={cn("relative", Tag === "span" && "inline-block", className)}
      {...props}
    >
      <span className="sr-only select-none">{children}</span>
      <span aria-hidden>
        {children.split(/(\s+)/).map((word) => {
          count += 1;
          if (!word.trim()) return word;
          return (
            <span key={`${count}`} className="inline-block whitespace-nowrap">
              {pieces(word).map((piece, index) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: letters keep their order
                  key={index}
                  data-letter=""
                  className="inline-block"
                >
                  {piece}
                </span>
              ))}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
