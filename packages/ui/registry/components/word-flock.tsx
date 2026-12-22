"use client";

import * as React from "react";
import { drawWords } from "@/components/ui/draw-words";
import { cn } from "@/lib/utils";

/** What a group of birds circles around while it is in the air. */
interface Loop {
  x: number;
  y: number;
  wide: number;
  high: number;
  way: number;
}

interface Bird {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Seconds until it takes off. Below 0 it has no plan to. */
  wait: number;
  /** Seconds it still wants to fly. */
  air: number;
  flying: boolean;
  loop: Loop;
  /** A number from 0 to 1 that makes each bird a little different. */
  own: number;
}

const MOST = 6000;
const NOWHERE: Loop = { x: 0, y: 0, wide: 1, high: 1, way: 1 };

export interface WordFlockProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The words. When they change, the birds fly over and settle as the new ones. */
  children: string;
  /** The tag around the words. */
  as?: "span" | "p" | "h1" | "h2" | "h3";
  /** How often birds take off by themselves, from 0 (only when scared) to 1. */
  idle?: number;
  /** How close the pointer can come before birds take off, in pixels. */
  reach?: number;
  /** The space between two birds, in pixels. Without it, it follows the size of the text. */
  gap?: number;
}

/** Words made of tiny birds. Small groups keep taking off and landing, and the pointer scares them up. */
export function WordFlock({
  children,
  as: Tag = "span",
  idle = 0.6,
  reach = 70,
  gap,
  className,
  ...props
}: WordFlockProps) {
  const root = React.useRef<HTMLElement>(null);
  const sky = React.useRef<HTMLSpanElement>(null);
  const change = React.useRef<(() => void) | undefined>(undefined);
  const settings = React.useRef({ idle, reach });
  settings.current = { idle, reach };
  const [ready, setReady] = React.useState(false);
  const [still, setStill] = React.useState(true);

  React.useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    const box = root.current;
    const place = sky.current;
    const words = box?.querySelector<HTMLElement>("[data-words]");
    const canvas = document.createElement("canvas");
    const pen = canvas.getContext("2d");
    if (!box || !place || !words || !pen || still) return;

    let birds: Bird[] = [];
    let em = 16;
    let space = 3;
    let scale = 1;
    let width = 0;
    let height = 0;
    let padX = 0;
    let padY = 0;
    let pointer: { x: number; y: number } | undefined;
    let ink = "";
    let flight = "";
    let time = 0;
    let next = 2.5;
    let before = 0;
    let frame = 0;
    let count = 0;
    let visible = false;
    let arrived = false;
    let settled = false;
    let lastLeft = box.offsetLeft;
    let pressed = { x: 0, y: 0 };

    const paint = () => {
      const style = getComputedStyle(box);
      ink = style.color;
      flight = style.getPropertyValue("--flock-flight").trim() || "#f97316";
    };

    const perches = () => {
      em = Number.parseFloat(getComputedStyle(words).fontSize);
      const area = box.getBoundingClientRect();
      const page = document.documentElement.clientWidth;
      padX = Math.max(0, Math.floor(Math.min(em * 1.4, area.left, page - area.right)));
      padY = Math.ceil(em * 1.2);
      width = area.width;
      height = area.height;
      scale = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.ceil((width + padX * 2) * scale);
      canvas.height = Math.ceil((height + padY * 2) * scale);
      canvas.style.cssText = `position:absolute;left:${-padX}px;top:${-padY}px;width:${width + padX * 2}px;height:${height + padY * 2}px;max-width:none`;
      paint();

      const picture = drawWords(words, 0, 2);
      const dots = picture
        .getContext("2d", { willReadFrequently: true })
        ?.getImageData(0, 0, picture.width, picture.height).data;
      let spots: [number, number][] = [];
      space = gap ?? Math.max(2, em / 34);
      while (dots) {
        spots = [];
        for (let y = space / 2; y < height; y += space) {
          for (let x = space / 2; x < width; x += space) {
            const at = (Math.floor(y * 2) * picture.width + Math.floor(x * 2)) * 4 + 3;
            if ((dots[at] ?? 0) > 110) spots.push([x, y]);
          }
        }
        if (spots.length <= MOST) break;
        space *= 1.15;
      }
      return spots;
    };

    const lift = (bird: Bird, loop: Loop, wait: number, air: number) => {
      bird.loop = loop;
      bird.wait = wait;
      bird.air = air;
    };

    const everyone = (x: number, y: number) => {
      const loop = {
        x: width / 2,
        y: height / 2,
        wide: Math.max(em, width * 0.34),
        high: Math.max(em * 0.5, height * 0.42),
        way: Math.random() < 0.5 ? -1 : 1,
      };
      for (const bird of birds) {
        lift(bird, loop, Math.hypot(bird.x - x, bird.y - y) / (em * 14), 1.3 + bird.own * 1.6);
      }
    };

    const settle = (spots: [number, number][], fly: boolean) => {
      for (let index = spots.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1));
        const spot = spots[index];
        const swap = spots[other];
        if (spot && swap) {
          spots[index] = swap;
          spots[other] = spot;
        }
      }
      const old = birds;
      birds = spots.map(([homeX, homeY], index) => {
        const from = old.length ? old[index % old.length] : undefined;
        const bird: Bird = {
          homeX,
          homeY,
          x: from?.x ?? homeX,
          y: from?.y ?? homeY,
          vx: from?.vx ?? 0,
          vy: from?.vy ?? 0,
          wait: -1,
          air: 0,
          flying: fly,
          loop: from?.loop ?? NOWHERE,
          own: Math.random(),
        };
        if (!fly) {
          bird.x = homeX;
          bird.y = homeY;
        }
        return bird;
      });
    };

    const arrive = () => {
      const way = Math.random() < 0.5 ? -1 : 1;
      const loop = { x: width / 2, y: height / 2, wide: width * 0.3, high: height * 0.4, way };
      for (const bird of birds) {
        bird.flying = true;
        bird.loop = loop;
        bird.air = 0.2 + bird.own * 1.3;
        bird.x = width / 2 - way * (width / 2 + padX * (0.4 + Math.random() * 0.6));
        bird.y = height * 0.5 + (Math.random() - 0.5) * (height + padY);
        bird.vx = way * em * (3 + Math.random() * 3);
        bird.vy = (Math.random() - 0.5) * em * 2;
      }
    };

    const step = (passed: number) => {
      time += passed;
      const { idle, reach } = settings.current;
      next -= passed;
      if (idle > 0 && next <= 0 && birds.length) {
        next = (0.5 + Math.random() * 1.2) / Math.min(1, idle);
        const first = birds[Math.floor(Math.random() * birds.length)];
        if (first) {
          const size = em * (0.25 + Math.random() * 0.35);
          const loop = {
            x: first.homeX + (Math.random() - 0.5) * em,
            y: first.homeY - em * 0.35,
            wide: em * (0.7 + Math.random() * 0.8),
            high: em * (0.35 + Math.random() * 0.3),
            way: Math.random() < 0.5 ? -1 : 1,
          };
          for (const bird of birds) {
            const far = Math.hypot(bird.homeX - first.homeX, bird.homeY - first.homeY);
            if (bird.flying || far > size || bird.own > 0.7) continue;
            lift(bird, loop, (far / size) * 0.35, 0.7 + bird.own * 1.6);
          }
        }
      }

      const speed = em * 3.4;
      let moving = false;
      const danger = pointer && {
        x: pointer.x,
        y: pointer.y,
        wide: reach * 1.35,
        high: reach * 0.95,
        way: 1,
      };
      for (const bird of birds) {
        if (danger) {
          const offX = bird.x - danger.x;
          const offY = bird.y - danger.y;
          const far = Math.hypot(offX, offY) || 1;
          if (far < reach) {
            if (!bird.flying) {
              bird.vx = (offX / far) * speed * (0.8 + bird.own);
              bird.vy = (offY / far) * speed * (0.8 + bird.own) - speed * 0.3;
              bird.flying = true;
              bird.wait = -1;
            }
            bird.loop = { ...danger, way: bird.own < 0.8 ? 1 : -1 };
            bird.air = Math.max(bird.air, 0.25 + bird.own * 0.6);
            const push = (1 - far / reach) * speed * 14 * passed;
            bird.vx += (offX / far) * push;
            bird.vy += (offY / far) * push;
          } else if (
            bird.flying &&
            bird.air < 0.1 &&
            Math.hypot(bird.homeX - danger.x, bird.homeY - danger.y) < reach
          ) {
            bird.loop = { ...danger, way: bird.own < 0.8 ? 1 : -1 };
            bird.air = 0.1 + bird.own * 0.3;
          }
        }
        if (bird.wait >= 0) {
          moving = true;
          bird.wait -= passed;
          if (bird.wait < 0) {
            bird.flying = true;
            bird.vy -= speed * (0.3 + bird.own * 0.5);
          }
        }
        if (!bird.flying) continue;
        moving = true;
        let wantX: number;
        let wantY: number;
        let turn = 4.5;
        if (bird.air > 0) {
          bird.air -= passed;
          const { loop } = bird;
          const size = 0.65 + bird.own * 0.7;
          const x = (bird.x - loop.x) / (loop.wide * size);
          const y = (bird.y - loop.y) / (loop.high * size);
          const far = Math.hypot(x, y) || 0.01;
          const inward = Math.max(-1.2, Math.min(1.2, (1 - far) * 1.4));
          const wind =
            Math.sin(bird.x * 0.021 + time * 1.7) + Math.cos(bird.y * 0.027 - time * 1.3);
          wantX = (-y * loop.way + x * inward) / far;
          wantY = (((x * loop.way + y * inward) / far) * loop.high) / loop.wide + wind * 0.22;
          const pace = speed * (0.85 + bird.own * 0.5);
          wantX *= pace;
          wantY *= pace;
        } else {
          const offX = bird.homeX - bird.x;
          const offY = bird.homeY - bird.y;
          const far = Math.hypot(offX, offY);
          if (far < 0.8 || (far < space && Math.hypot(bird.vx, bird.vy) * passed > far)) {
            bird.x = bird.homeX;
            bird.y = bird.homeY;
            bird.vx = 0;
            bird.vy = 0;
            bird.flying = false;
            continue;
          }
          const pace = Math.min(speed * 1.3, far * 6 + em * 0.25);
          wantX = (offX / far) * pace;
          wantY = (offY / far) * pace;
          turn = 9;
        }
        const grip = Math.min(1, turn * passed);
        bird.vx += (wantX - bird.vx) * grip;
        bird.vy += (wantY - bird.vy) * grip;
        bird.x += bird.vx * passed;
        bird.y += bird.vy * passed;
        const edgeX = Math.min(padX, em * 0.5);
        const edgeY = em * 0.5;
        const overX =
          Math.max(0, bird.x - (width + padX - edgeX)) + Math.min(0, bird.x + padX - edgeX);
        const overY =
          Math.max(0, bird.y - (height + padY - edgeY)) + Math.min(0, bird.y + padY - edgeY);
        bird.vx -= overX * 60 * passed;
        bird.vy -= overY * 60 * passed;
      }
      return moving;
    };

    const draw = () => {
      pen.setTransform(scale, 0, 0, scale, padX * scale, padY * scale);
      pen.clearRect(-padX, -padY, width + padX * 2, height + padY * 2);
      const size = space * 0.78;
      pen.fillStyle = ink;
      for (const bird of birds) {
        if (!bird.flying) pen.fillRect(bird.x - size / 2, bird.y - size / 2, size, size);
      }
      pen.strokeStyle = flight;
      pen.lineWidth = Math.max(1, size * 0.72);
      pen.beginPath();
      for (const bird of birds) {
        if (!bird.flying) continue;
        const pace = Math.hypot(bird.vx, bird.vy) || 1;
        const flap = 0.75 + 0.45 * Math.sin(time * 26 + bird.own * 40);
        const long = Math.max(size, Math.min(size * 3, pace * 0.018)) * flap;
        const x = ((bird.vx / pace) * long) / 2;
        const y = ((bird.vy / pace) * long) / 2;
        pen.moveTo(bird.x - x, bird.y - y);
        pen.lineTo(bird.x + x, bird.y + y);
      }
      pen.stroke();
    };

    const loop = (now: number) => {
      const passed = Math.min(0.034, Math.max(0, (now - before) / 1000));
      before = now;
      count += 1;
      if (count % 20 === 0) {
        const last = ink + flight;
        paint();
        if (last !== ink + flight) draw();
      }
      const moving = step(passed);
      if (moving || settled !== moving) draw();
      settled = moving;
      const busy = moving || settings.current.idle > 0 || pointer;
      frame = visible && busy ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (frame || !visible) return;
      before = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const aim = (event: PointerEvent) => {
      const area = box.getBoundingClientRect();
      return { x: event.clientX - area.left, y: event.clientY - area.top };
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const { x, y } = aim(event);
      const { reach } = settings.current;
      const near = x > -reach && y > -reach && x < width + reach && y < height + reach;
      pointer = near ? { x, y } : undefined;
      if (near) start();
    };
    const leave = () => {
      pointer = undefined;
    };
    const press = (event: PointerEvent) => {
      pressed = aim(event);
    };
    const click = () => {
      if (getSelection()?.toString()) return;
      everyone(pressed.x, pressed.y);
      start();
    };

    const host = box.closest("a, button") ?? box;
    const sizes = new ResizeObserver(() => {
      const area = box.getBoundingClientRect();
      if (Math.abs(area.width - width) < 1 && Math.abs(area.height - height) < 1) return;
      settle(perches(), true);
      draw();
      start();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (!visible) return;
      if (!arrived) {
        arrived = true;
        arrive();
      }
      start();
    });
    change.current = () => {
      const left = box.offsetLeft;
      settle(perches(), true);
      const moved = lastLeft - left;
      lastLeft = left;
      for (const bird of birds) bird.x += moved;
      everyone(width / 2, height / 2);
      for (const bird of birds) bird.air = 0.3 + bird.own * 1.1;
      start();
    };

    settle(perches(), false);
    place.append(canvas);
    setReady(true);
    sizes.observe(box);
    sight.observe(box);
    document.fonts?.ready.then(() => {
      if (canvas.isConnected) settle(perches(), true);
    });
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    box.addEventListener("pointerdown", press);
    host.addEventListener("click", click);

    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      change.current = undefined;
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      box.removeEventListener("pointerdown", press);
      host.removeEventListener("click", click);
      canvas.remove();
      setReady(false);
    };
  }, [still, gap]);

  const first = React.useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: it runs when the words change
  React.useLayoutEffect(() => {
    if (first.current) first.current = false;
    else change.current?.();
  }, [children]);

  return (
    <Tag
      ref={root as React.RefObject<never>}
      className={cn("relative", Tag === "span" && "inline-block", className)}
      {...props}
    >
      <span
        data-words=""
        style={ready ? ({ WebkitTextFillColor: "transparent" } as React.CSSProperties) : undefined}
      >
        {children}
      </span>
      <span ref={sky} aria-hidden className="pointer-events-none" />
    </Tag>
  );
}
