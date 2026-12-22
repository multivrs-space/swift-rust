"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type DotFieldPattern = "swell" | "drops" | "tide";

export interface DotFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How the dots move: slow hills, rings from falling drops, or a wave that washes across. */
  pattern?: DotFieldPattern;
  /** Pixels between dots. */
  gap?: number;
  /** Radius of a dot at the top of a wave, in pixels. */
  size?: number;
  /** How fast it moves. 1 is normal, 2 is twice as fast. */
  speed?: number;
  /** Any CSS colour. Leave out to use the text colour. */
  color?: string;
  /** Colour at the top of a wave. Leave out to use one colour. */
  crestColor?: string;
  /** Fades the dots behind the content, so it stays easy to read. */
  quiet?: boolean;
  /** Dots move aside for the pointer, and a press sends out a ring. */
  interactive?: boolean;
  /** Holds the dots still. */
  paused?: boolean;
}

interface Drop {
  x: number;
  y: number;
  at: number;
}

const LEVELS = 10;
const MOST_DOTS = 4500;
const DROP_LIFE = 3.2;
const STILL_AT = 5;

const smooth = (value: number) => {
  const v = Math.min(1, Math.max(0, value));
  return v * v * (3 - 2 * v);
};

function ring(x: number, y: number, time: number, drop: Drop) {
  const age = time - drop.at;
  if (age < 0 || age > DROP_LIFE) return 0;
  const away = (Math.hypot(x - drop.x, y - drop.y) - age * 130) / 26;
  return Math.exp(-away * away) * (1 - age / DROP_LIFE);
}

function heightAt(pattern: DotFieldPattern, x: number, y: number, time: number, width: number) {
  if (pattern === "drops") return 0;
  if (pattern === "tide") {
    const shore = x + Math.sin(y * 0.012 + time * 0.6) * 34 + Math.sin(y * 0.031 - time) * 10;
    const length = Math.max(320, width * 0.7);
    const behind = (((time * 90 - shore) % length) + length) % length;
    return (1 - behind / length) ** 3;
  }
  const hills =
    Math.sin(x * 0.011 + time * 0.7) +
    Math.sin(y * 0.014 - x * 0.005 - time * 0.5) +
    Math.sin((x + y) * 0.007 + time * 0.35);
  return smooth((hills + 1.2) / 3.6);
}

/** A field of dots that moves in waves, behind anything you put inside it. */
export function DotField({
  pattern = "swell",
  gap = 18,
  size = 3,
  speed = 1,
  color,
  crestColor,
  quiet = true,
  interactive = true,
  paused = false,
  className,
  children,
  ...props
}: DotFieldProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const clock = React.useRef(STILL_AT);
  const fallen = React.useRef<Drop[]>([]);

  React.useEffect(() => {
    const box = root.current;
    const surface = canvas.current;
    const pen = surface?.getContext("2d");
    if (!box || !surface || !pen) return;

    const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const drops = fallen.current;
    const pointer = { x: 0, y: 0, pull: 0, inside: false };
    let width = 0;
    let height = 0;
    let base = "";
    let crest = "";
    let words: DOMRect | null = null;
    let frame = 0;
    let frames = 0;
    let last = 0;
    let nextDrop = 0;
    let visible = false;

    const still = () => paused || lessMotion.matches;

    const measure = () => {
      const area = box.getBoundingClientRect();
      const ratio = Math.min(2, devicePixelRatio || 1);
      width = box.clientWidth;
      height = box.clientHeight;
      const across = Math.round(width * ratio);
      const down = Math.round(height * ratio);
      if (surface.width !== across || surface.height !== down) {
        surface.width = across;
        surface.height = down;
      }
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      const style = getComputedStyle(surface);
      base = style.color;
      crest = style.outlineColor;
      words = null;
      if (quiet && content.current?.hasChildNodes()) {
        const range = document.createRange();
        range.selectNodeContents(content.current);
        const found = range.getBoundingClientRect();
        if (found.width > 0) {
          words = new DOMRect(
            found.x - area.x - box.clientLeft,
            found.y - area.y - box.clientTop,
            found.width,
            found.height,
          );
        }
      }
    };

    const draw = () => {
      const time = clock.current;
      const step = Math.max(6, gap, Math.sqrt((width * height) / MOST_DOTS));
      const levels = Array.from({ length: LEVELS }, () => new Path2D());
      const left = ((width % step) + step) / 2 - step;
      const top = ((height % step) + step) / 2 - step;

      for (let y = top; y < height + step; y += step) {
        for (let x = left; x < width + step; x += step) {
          let lift = heightAt(pattern, x, y, time, width);
          for (const drop of drops) lift += ring(x, y, time, drop);
          lift = Math.min(1, lift);

          let shown = 0.16 + lift * 0.84;
          if (words) {
            const dx = (x - words.x - words.width / 2) / (words.width / 2 + 40);
            const dy = (y - words.y - words.height / 2) / (words.height / 2 + 40);
            shown *= smooth((Math.hypot(dx, dy) - 0.85) / 0.65);
          }
          if (shown < 0.03) continue;

          let px = x;
          let py = y - lift * step * 0.35;
          if (pointer.pull > 0.01) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy) || 1;
            const push = Math.exp(-((distance / 70) ** 2)) * pointer.pull * 26;
            px += (dx / distance) * push;
            py += (dy / distance) * push;
          }

          const radius = size * (0.3 + lift * 0.7);
          const path = levels[Math.min(LEVELS - 1, Math.floor(shown * LEVELS))] as Path2D;
          path.moveTo(px + radius, py);
          path.arc(px, py, radius, 0, Math.PI * 2);
        }
      }

      pen.clearRect(0, 0, width, height);
      levels.forEach((path, at) => {
        const strength = (at + 1) / LEVELS;
        pen.globalAlpha = strength;
        pen.fillStyle = base;
        pen.fill(path);
        if (crest !== base) {
          pen.globalAlpha = strength ** 2;
          pen.fillStyle = crest;
          pen.fill(path);
        }
      });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const passed = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock.current += passed * speed;
      pointer.pull += ((pointer.inside ? 1 : 0) - pointer.pull) * Math.min(1, passed * 7);

      const time = clock.current;
      while (drops[0] && time - drops[0].at > DROP_LIFE) drops.shift();
      if (pattern === "drops" && time > nextDrop) {
        drops.push({ x: Math.random() * width, y: Math.random() * height, at: time });
        nextDrop = time + 0.5 + Math.random() * 0.7;
      }
      if (frames++ % 20 === 0) measure();
      draw();
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      measure();
      if (!still()) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
        return;
      }
      if (pattern === "drops" && drops.length === 0) {
        const time = clock.current;
        drops.push(
          { x: width * 0.24, y: height * 0.34, at: time - 1.1 },
          { x: width * 0.78, y: height * 0.62, at: time - 0.6 },
        );
      }
      draw();
    };

    const place = (event: PointerEvent) => {
      const area = box.getBoundingClientRect();
      pointer.x = event.clientX - area.x - box.clientLeft;
      pointer.y = event.clientY - area.y - box.clientTop;
    };
    const move = (event: PointerEvent) => {
      place(event);
      pointer.inside = event.pointerType !== "touch";
    };
    const leave = () => {
      pointer.inside = false;
    };
    const press = (event: PointerEvent) => {
      place(event);
      if (still()) return;
      if (drops.length > 11) drops.shift();
      drops.push({ x: pointer.x, y: pointer.y, at: clock.current });
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      refresh();
    });
    const resized = new ResizeObserver(refresh);
    const themed = new MutationObserver(refresh);
    seen.observe(box);
    resized.observe(box);
    themed.observe(document.documentElement, { attributeFilter: ["class", "style", "data-theme"] });
    themed.observe(surface, { attributeFilter: ["style"] });
    lessMotion.addEventListener("change", refresh);
    if (interactive) {
      box.addEventListener("pointermove", move);
      box.addEventListener("pointerleave", leave);
      box.addEventListener("pointerdown", press);
    }
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      themed.disconnect();
      lessMotion.removeEventListener("change", refresh);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerdown", press);
    };
  }, [pattern, gap, size, speed, quiet, interactive, paused]);

  return (
    <div ref={root} className={cn("relative isolate overflow-hidden", className)} {...props}>
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full"
        style={{ color, outlineColor: crestColor ?? color ?? "currentColor" }}
      />
      <div ref={content} className="grid size-full place-items-center">
        {children}
      </div>
    </div>
  );
}
