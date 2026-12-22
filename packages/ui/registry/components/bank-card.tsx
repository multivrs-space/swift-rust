"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BankCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The last four digits. Never pass the whole number: anything longer is cut to the last four. */
  last4: string;
  /** The name on the card. */
  holder: string;
  /** Such as `08/29`. */
  expires: string;
  /** The name of the bank, or what people call this card. */
  bank?: React.ReactNode;
  /** The logo of the card network, in the bottom corner. */
  mark?: React.ReactNode;
  /** What the back shows. With it, the card can be turned over. */
  back?: React.ReactNode;
  /** Covers the card with frost, for one that is paused. */
  frozen?: boolean;
  /** Leans the card towards the pointer. */
  tilt?: boolean;
  /** Classes for both sides, such as `bg-emerald-900 text-emerald-50`. */
  faceClassName?: string;
}

const LEAN = 9;

/** Rings of waves inside each other. Each set of digits makes its own. */
function engrave(digits: string) {
  const [a = 4, b = 1, c = 4, d = 2] = [...digits].map(Number);
  const petals = 3 + ((a * 3 + d) % 10);
  const ripples = petals * (2 + (b % 3));
  const deep = 0.08 + (c / 9) * 0.24;
  const fine = 0.03 + (d / 9) * 0.07;
  const points: string[] = [];
  for (let step = 0; step < 240; step++) {
    const angle = (step / 240) * Math.PI * 2;
    const wave = deep * Math.sin(petals * angle) + fine * Math.sin(ripples * angle);
    const reach = 100 * (1 - deep - fine + wave);
    points.push(`${(reach * Math.cos(angle)).toFixed(1)} ${(reach * Math.sin(angle)).toFixed(1)}`);
  }
  const twist = (((b * 7 + c) % 9) - 4) * 1.6;
  return {
    path: `M${points.join("L")}Z`,
    centre: `${176 + ((a + c) % 5) * 22} ${46 + ((b + d) % 5) * 24}`,
    rings: Array.from(
      { length: 18 },
      (_, at) => `rotate(${(at * twist).toFixed(1)}) scale(${(1.7 - at * 0.09).toFixed(2)})`,
    ),
  };
}

function Engraving({ digits, id }: { digits: string; id: string }) {
  const { path, centre, rings } = engrave(digits);
  return (
    <svg
      viewBox="0 0 316 200"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 -z-10 size-full opacity-25"
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      <defs>
        <path id={id} d={path} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      </defs>
      <g transform={`translate(${centre})`}>
        {rings.map((ring) => (
          <use key={ring} href={`#${id}`} transform={ring} />
        ))}
      </g>
    </svg>
  );
}

function Chip() {
  return (
    <svg viewBox="0 0 48 36" className="w-[13cqw] text-black/45" aria-hidden>
      <rect width="48" height="36" rx="7" className="fill-amber-200" />
      <path
        d="M0 12h15M0 24h15M33 12h15M33 24h15M15 0v36M33 0v36M15 12c5 0 5 12 0 12M33 12c-5 0-5 12 0 12"
        fill="none"
        stroke="currentColor"
      />
    </svg>
  );
}

/** A payment card to look at: the bank, the last four digits, and a back that people can turn to. */
export function BankCard({
  last4,
  holder,
  expires,
  bank,
  mark,
  back,
  frozen = false,
  tilt = true,
  faceClassName,
  className,
  ...props
}: BankCardProps) {
  const id = React.useId();
  const card = React.useRef<HTMLDivElement>(null);
  const [turned, setTurned] = React.useState(false);
  const digits = last4.replace(/\D/g, "").slice(-4);
  const over = turned && back !== undefined;

  const lean = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!tilt || !card.current || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.current.style.transform = `rotateX(${((0.5 - y) * LEAN * 2).toFixed(2)}deg) rotateY(${((x - 0.5) * LEAN * 2).toFixed(2)}deg)`;
    event.currentTarget.style.setProperty("--light-x", `${Math.round(x * 100)}%`);
    event.currentTarget.style.setProperty("--light-y", `${Math.round(y * 100)}%`);
  };

  const face = cn(
    "absolute inset-0 isolate overflow-hidden rounded-(--corner) bg-neutral-900 font-(family-name:--d-font) text-neutral-50 backface-hidden [border:var(--d-border,0px)_solid_var(--d-card-line,transparent)] [box-shadow:var(--d-card-shadow,0_8px_20px_rgb(0_0_0/0.18))]",
    faceClassName,
  );
  const light = (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_var(--light-x,20%)_var(--light-y,0%),rgb(255_255_255/0.22),transparent_60%)]"
    />
  );

  return (
    <div
      className={cn(
        "@container relative aspect-[1.586] w-full max-w-sm perspective-distant [--corner:var(--d-radius-card,5cqw)]",
        className,
      )}
      onPointerMove={lean}
      onPointerLeave={() => card.current?.style.removeProperty("transform")}
      {...props}
    >
      {back !== undefined && (
        <button
          type="button"
          aria-pressed={turned}
          aria-label="Show the back of the card"
          onClick={() => setTurned(!turned)}
          className="absolute inset-0 cursor-pointer rounded-(--corner) outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        />
      )}
      <div
        ref={card}
        className="pointer-events-none size-full transition-transform duration-300 ease-out transform-3d"
      >
        <div
          className={cn(
            "size-full transition-transform duration-700 ease-in-out transform-3d motion-reduce:transition-none",
            over && "rotate-y-180",
          )}
        >
          <div className={face} inert={over}>
            <Engraving digits={digits} id={id} />
            {light}
            <div className="flex size-full flex-col justify-between p-[6.5cqw] text-left text-[4cqw] leading-tight">
              <div className="flex items-start justify-between gap-4">
                <span className="text-[5.2cqw] font-semibold tracking-tight">{bank}</span>
                {frozen && (
                  <span className="rounded-full bg-white px-[3cqw] py-[1.2cqw] text-[3.4cqw] font-medium text-sky-950">
                    Frozen
                  </span>
                )}
              </div>
              <Chip />
              <div>
                <p className="font-mono text-[6cqw] tracking-wider">
                  <span aria-hidden>•••• </span>
                  <span className="sr-only">Card ending in </span>
                  {digits}
                </p>
                <div className="mt-[3cqw] flex items-end justify-between gap-4">
                  <span className="min-w-0 flex-1 truncate">{holder}</span>
                  <span className="tabular-nums">
                    <span className="sr-only">Expires </span>
                    {expires}
                  </span>
                  {mark}
                </div>
              </div>
            </div>
            {frozen && <Frost />}
          </div>
          {back !== undefined && (
            <div className={cn(face, "rotate-y-180")} inert={!over}>
              {light}
              <div className="mt-[7cqw] h-[13cqw] bg-black/80" />
              <div className="p-[6.5cqw] text-left text-[4cqw] leading-snug [&_:is(a,button,input)]:pointer-events-auto">
                {back}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Frost() {
  return (
    <span
      aria-hidden
      className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(186_230_253/0.08)_35%,rgb(224_242_254/0.4))]"
    />
  );
}
