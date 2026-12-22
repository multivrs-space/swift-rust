"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ScratchOffProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The words on the cover. They also name the button that uncovers everything. */
  label?: string;
  /** A picture for the cover, in place of the foil. */
  cover?: string;
  /** The width of the coin, in pixels. */
  coin?: number;
  /** How much has to be rubbed away before the rest comes off, from 0 to 1. */
  clearAt?: number;
  /** Called once, when the cover comes off. */
  onReveal?: () => void;
  /** Classes for the cover, such as `bg-amber-400 text-amber-950` for another foil. */
  coverClassName?: string;
}

interface Dab {
  x: number;
  y: number;
  size: number;
}

const COLUMNS = 24;

/** A round shape with a rough edge, as a coin leaves on foil. */
function roughStamp(size: number): HTMLCanvasElement {
  const stamp = document.createElement("canvas");
  stamp.width = size;
  stamp.height = size;
  const ink = stamp.getContext("2d");
  if (!ink) return stamp;
  const middle = size / 2;
  ink.beginPath();
  for (let step = 0; step < 40; step++) {
    const angle = (step / 40) * Math.PI * 2;
    const reach = middle * (0.74 + Math.random() * 0.14);
    ink.lineTo(middle + Math.cos(angle) * reach, middle + Math.sin(angle) * reach);
  }
  ink.fill();
  for (let speck = 0; speck < 26; speck++) {
    const angle = Math.random() * Math.PI * 2;
    const reach = middle * (0.8 + Math.random() * 0.16);
    const width = middle * (0.03 + Math.random() * 0.06);
    ink.beginPath();
    ink.arc(
      middle + Math.cos(angle) * reach,
      middle + Math.sin(angle) * reach,
      width,
      0,
      Math.PI * 2,
    );
    ink.fill();
  }
  return stamp;
}

function drawFoil(
  ink: CanvasRenderingContext2D,
  width: number,
  height: number,
  label: string,
  foil: HTMLElement,
) {
  const { backgroundColor, color, fontFamily } = getComputedStyle(foil);
  ink.fillStyle = backgroundColor;
  ink.fillRect(0, 0, width, height);

  const sheen = ink.createLinearGradient(0, 0, width, height);
  sheen.addColorStop(0, "rgb(255 255 255 / 0.35)");
  sheen.addColorStop(0.45, "rgb(255 255 255 / 0)");
  sheen.addColorStop(0.6, "rgb(255 255 255 / 0.25)");
  sheen.addColorStop(1, "rgb(0 0 0 / 0.12)");
  ink.fillStyle = sheen;
  ink.fillRect(0, 0, width, height);

  ink.strokeStyle = color;
  ink.globalAlpha = 0.09;
  ink.beginPath();
  for (let x = -height; x < width; x += 7) {
    ink.moveTo(x, height);
    ink.lineTo(x + height, 0);
  }
  ink.stroke();
  ink.globalAlpha = 1;

  ink.fillStyle = color;
  ink.font = `600 16px ${fontFamily}`;
  ink.textAlign = "center";
  ink.textBaseline = "middle";
  ink.fillText(label, width / 2, height / 2, width - 32);
}

function drawPicture(
  ink: CanvasRenderingContext2D,
  width: number,
  height: number,
  picture: HTMLImageElement,
) {
  const scale = Math.max(width / picture.naturalWidth, height / picture.naturalHeight);
  const wide = picture.naturalWidth * scale;
  const tall = picture.naturalHeight * scale;
  ink.drawImage(picture, (width - wide) / 2, (height - tall) / 2, wide, tall);
}

/** Covers what is inside until someone rubs it off. */
export function ScratchOff({
  label = "Scratch here",
  cover,
  coin = 44,
  clearAt = 0.5,
  onReveal,
  coverClassName,
  className,
  children,
  ...props
}: ScratchOffProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const foil = React.useRef<HTMLSpanElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const stamp = React.useRef<HTMLCanvasElement | null>(null);
  const dabs = React.useRef<Dab[]>([]);
  const cleared = React.useRef(new Set<number>());
  const last = React.useRef<{ x: number; y: number; moved: boolean; again: boolean } | null>(null);
  const [painted, setPainted] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const press = React.useCallback((dab: Dab, turn: number) => {
    const ink = canvas.current?.getContext("2d");
    if (!canvas.current || !ink || !stamp.current) return;
    const { clientWidth: width, clientHeight: height } = canvas.current;
    ink.save();
    ink.globalCompositeOperation = "destination-out";
    ink.translate(dab.x * width, dab.y * height);
    ink.rotate(turn * 2.4);
    ink.drawImage(stamp.current, -dab.size / 2, -dab.size / 2, dab.size, dab.size);
    ink.restore();
  }, []);

  React.useEffect(() => {
    const surface = canvas.current;
    const ink = surface?.getContext("2d");
    if (!surface || !ink) return;
    let picture: HTMLImageElement | undefined;
    let gone = false;
    stamp.current = roughStamp(coin * 2);

    const paint = () => {
      const { clientWidth: width, clientHeight: height } = surface;
      if (gone || !width || !height || !foil.current) return;
      const sharpness = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = width * sharpness;
      surface.height = height * sharpness;
      ink.scale(sharpness, sharpness);
      if (picture?.naturalWidth) drawPicture(ink, width, height, picture);
      else drawFoil(ink, width, height, label, foil.current);
      dabs.current.forEach(press);
      setPainted(true);
    };

    if (cover) {
      picture = new Image();
      picture.onload = paint;
      picture.onerror = paint;
      picture.src = cover;
    } else {
      paint();
    }
    const watch = new ResizeObserver(() => {
      if (!picture || picture.complete) paint();
    });
    watch.observe(surface);
    return () => {
      gone = true;
      watch.disconnect();
    };
  }, [coin, cover, label, press]);

  const reveal = () => {
    if (open) return;
    last.current = null;
    setOpen(true);
    onReveal?.();
    requestAnimationFrame(() => content.current?.focus({ preventScroll: true }));
  };

  const pointOf = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top, box };
  };

  const cellAt = (x: number, y: number, box: DOMRect) =>
    Math.floor((y / box.width) * COLUMNS) * COLUMNS + Math.floor((x / box.width) * COLUMNS);

  const rub = (x: number, y: number, box: DOMRect, size: number) => {
    const dab = { x: x / box.width, y: y / box.height, size };
    dabs.current.push(dab);
    press(dab, dabs.current.length - 1);
    const step = box.width / COLUMNS;
    const reach = size * 0.4;
    for (let row = Math.max(0, y - reach); row <= Math.min(box.height - 1, y + reach); row += step)
      for (let at = Math.max(0, x - reach); at <= Math.min(box.width - 1, x + reach); at += step)
        if (Math.hypot(at - x, row - y) <= reach) cleared.current.add(cellAt(at, row, box));
  };

  const enough = (box: DOMRect) =>
    cleared.current.size >= clearAt * COLUMNS * Math.ceil((box.height / box.width) * COLUMNS);

  return (
    <div
      className={cn(
        "ui-card relative isolate w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground",
        className,
      )}
      {...props}
    >
      <div
        ref={content}
        tabIndex={-1}
        inert={painted && !open}
        className={cn(
          "size-full outline-hidden",
          !painted && !open && "invisible noscript:visible",
        )}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label={label}
        className={cn(
          "absolute inset-0 z-10 size-full cursor-grab touch-none select-none overflow-hidden rounded-[inherit] transition-[opacity,visibility] duration-500 active:cursor-grabbing motion-reduce:transition-none noscript:hidden",
          "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foreground",
          open && "invisible opacity-0",
        )}
        onClick={(event) => {
          if (event.detail === 0) reveal();
        }}
        onPointerDown={(event) => {
          if (open || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          const { x, y, box } = pointOf(event);
          last.current = { x, y, moved: false, again: cleared.current.has(cellAt(x, y, box)) };
          rub(x, y, box, coin);
        }}
        onPointerMove={(event) => {
          const from = last.current;
          if (!from) return;
          const { x, y, box } = pointOf(event);
          const far = Math.hypot(x - from.x, y - from.y);
          if (far < 4) return;
          const steps = Math.ceil(far / (coin / 5));
          for (let step = 1; step <= steps; step++)
            rub(
              from.x + ((x - from.x) * step) / steps,
              from.y + ((y - from.y) * step) / steps,
              box,
              coin,
            );
          last.current = { x, y, moved: true, again: false };
        }}
        onPointerUp={(event) => {
          const from = last.current;
          if (!from) return;
          last.current = null;
          const { x, y, box } = pointOf(event);
          if (!from.moved) rub(x, y, box, coin * 2);
          if ((from.again && !from.moved) || enough(box)) reveal();
        }}
        onPointerCancel={() => {
          last.current = null;
        }}
      >
        <span
          ref={foil}
          className={cn(
            "absolute inset-0 grid place-items-center bg-zinc-400 px-4 font-semibold text-zinc-950",
            coverClassName,
            painted && "hidden",
          )}
        >
          {label}
        </span>
        <canvas ref={canvas} aria-hidden className="block size-full" />
      </button>
    </div>
  );
}
