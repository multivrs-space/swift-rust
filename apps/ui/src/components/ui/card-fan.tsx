"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface FanValue {
  cards: string[];
  open: boolean;
  active: string | undefined;
  /** Whether the active card lies on top of the others. */
  front: boolean;
  show: (id: string, front: boolean) => void;
  register: (id: string) => () => void;
  /** Whether the last press came from a finger or a pen. */
  touching: React.RefObject<boolean>;
}

const FanContext = React.createContext<FanValue | null>(null);

export interface CardFanProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What the cards are, for screen readers. */
  label: string;
  /** The width of one card, in pixels. Cards get smaller where there is less room. */
  cardWidth?: number;
  /** Keeps the cards spread out. */
  alwaysOpen?: boolean;
}

/** Cards in a pile that spread out like a hand of playing cards. */
export function CardFan({
  label,
  cardWidth = 190,
  alwaysOpen = false,
  className,
  style,
  children,
  ...props
}: CardFanProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const touching = React.useRef(false);
  const [cards, setCards] = React.useState<string[]>([]);
  const [opened, setOpened] = React.useState(false);
  const [active, setActive] = React.useState<string>();
  const [front, setFront] = React.useState(false);
  const [plain, setPlain] = React.useState(false);
  const open = alwaysOpen || opened;

  const register = React.useCallback((id: string) => {
    setCards((all) => [...all, id]);
    return () => setCards((all) => all.filter((other) => other !== id));
  }, []);

  const show = React.useCallback((id: string, onTop: boolean) => {
    setOpened(true);
    setFront(onTop);
    setActive(id);
  }, []);

  const close = React.useCallback(() => {
    setOpened(false);
    setActive(undefined);
  }, []);

  React.useEffect(() => {
    setPlain(!root.current?.querySelector("li :is(a[href], button)"));
  }, []);

  React.useEffect(() => {
    if (!opened) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [opened, close]);

  const move = (way: number) => {
    const at = active === undefined ? -1 : cards.indexOf(active);
    const next = Math.min(cards.length - 1, Math.max(0, at + way));
    const id = cards[next];
    if (!id) return;
    show(id, true);
    root.current
      ?.querySelectorAll("li[data-fan-card]")
      [next]?.querySelector<HTMLElement>("a[href], button")
      ?.focus();
  };

  const value = React.useMemo(
    () => ({ cards, open, active, front, show, register, touching }),
    [cards, open, active, front, show, register],
  );

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: it only listens; the cards and the list take focus
    <div
      ref={root}
      className={cn("@container w-full", className)}
      style={{ "--most": `${cardWidth}px`, ...style } as React.CSSProperties}
      onPointerDownCapture={(event) => {
        touching.current = event.pointerType !== "mouse";
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        if (!event.currentTarget.querySelector(":focus-visible")) close();
      }}
      onFocus={(event) => {
        if (touching.current || event.target.closest("li")) return;
        if (cards[0]) show(cards[0], true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        touching.current = false;
        if (event.key === "Escape") close();
        const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!way) return;
        event.preventDefault();
        move(way);
      }}
      {...props}
    >
      <ul
        aria-label={label}
        tabIndex={plain ? 0 : undefined}
        className="relative mx-auto h-[calc(var(--card)*1.8)] w-(--card) rounded-2xl outline-offset-4 outline-ring [--card:min(var(--most),34cqw)] focus-visible:outline-2"
      >
        <FanContext.Provider value={value}>{children}</FanContext.Provider>
      </ul>
    </div>
  );
}

export interface FanCardProps extends React.HTMLAttributes<HTMLElement> {
  /** Makes the whole card a link. */
  href?: string;
}

/** One card. It takes the size the fan gives it. */
export function FanCard({ href, className, ...props }: FanCardProps) {
  const id = React.useId();
  const fan = React.useContext(FanContext);
  const register = fan?.register;
  React.useEffect(() => register?.(id), [register, id]);

  const cards = fan?.cards ?? [];
  const index = cards.indexOf(id);
  const last = cards.length - 1;
  const side = index >= 0 && last > 0 ? (index / last) * 2 - 1 : 0;
  const lifted = fan?.active === id;
  const chosen = fan?.active === undefined ? -1 : cards.indexOf(fan.active);
  const aside = chosen < 0 || lifted ? 0 : 0.14 / (index - chosen);

  const times = (amount: number) => `var(--card) * ${amount.toFixed(3)}`;
  const turn = side * (fan?.open ? Math.min(16, last * 4) : Math.min(7, last * 2));
  const across = fan?.open
    ? `min(50cqw - var(--card), ${times(last * 0.27)}) * ${side.toFixed(3)} + ${times(aside)}`
    : times(side * 0.05);
  const down = times(fan?.open ? side * side * 0.1 : 0);

  const Tag = href ? "a" : "div";
  return (
    <li
      data-fan-card=""
      className={cn(
        "absolute inset-x-0 bottom-[calc(var(--card)*0.24)] aspect-5/7 origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.3,1.35,0.5,1)] motion-reduce:transition-none",
        lifted && fan?.front && "z-10",
      )}
      style={{
        transform: `translate(calc(${across}), calc(${down})) rotate(${turn.toFixed(1)}deg)`,
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") fan?.show(id, false);
      }}
      onFocus={(event) => {
        if (!fan?.touching.current && event.target.matches(":focus-visible")) fan?.show(id, true);
      }}
      onClickCapture={(event) => {
        if (!fan?.touching.current || (fan.open && lifted)) return;
        event.preventDefault();
        event.stopPropagation();
        fan.show(id, true);
      }}
    >
      <div
        className={cn(
          "size-full transition-transform duration-300 ease-out motion-reduce:transition-none",
          lifted && "-translate-y-[9%]",
        )}
      >
        <Tag
          href={href}
          draggable={false}
          className={cn(
            "ui-card relative isolate flex size-full select-none flex-col overflow-hidden rounded-xl border border-border bg-card p-4 text-left text-card-foreground shadow-md",
            href &&
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            className,
          )}
          {...props}
        />
      </div>
    </li>
  );
}
