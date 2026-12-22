"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * swift-rust ui · Chart
 *
 * type    — what kind of chart: area, line, bar, pie, radar, radial, scatter or heatmap
 * variant — a version of that type, listed in CHART_VARIANTS. The first one is the default.
 *
 * It needs no library, and it is drawn on the server. Set --chart-1 to --chart-8 for your colours.
 */

export const CHART_VARIANTS = {
  area: ["smooth", "linear", "step", "stacked", "percent"],
  line: ["smooth", "linear", "step", "dots"],
  bar: ["grouped", "stacked", "percent", "horizontal"],
  pie: ["donut", "pie", "half"],
  radar: ["filled", "line"],
  radial: ["rings", "gauge"],
  scatter: ["points", "bubble"],
  heatmap: ["grid", "dots"],
} as const;

export type ChartType = keyof typeof CHART_VARIANTS;
export type ChartRow = Record<string, string | number | null | undefined>;

export interface ChartSeries {
  key: string;
  label?: string;
  color?: string;
}

interface ChartOptions {
  /** One object for each point, bar or slice. */
  data: ChartRow[];
  /** The field that names each row. Dates such as "2026-04-01" are written out for you. In a scatter chart it is a number. */
  x: string;
  /** The fields to draw, by name. Use `{ key, label, color }` to change how one looks. */
  series: (string | ChartSeries)[];
  /** Says what the chart shows, for people who can't see it. */
  label: string;
  /** Height of the drawing, in pixels. */
  height?: number;
  /** How to write the numbers, such as `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
  /** How to write the dates in `x`, such as `{ month: "long" }`. */
  dateFormat?: Intl.DateTimeFormatOptions;
  /** The language numbers and dates are written in. */
  locale?: string;
  /** A dashed line to compare with, such as a target. For area, line, bar and scatter charts. */
  goal?: { value: number; label: string };
  /** Turn off to leave only the drawing, for a small chart beside a number. */
  axes?: boolean;
  /** The value that fills a radial chart. */
  max?: number;
  /** The field that sets how big each bubble is. */
  size?: string;
  /** The field with each point's name, for a scatter chart. */
  name?: string;
  /** What the numbers along the bottom are. */
  xLabel?: string;
  /** What the numbers up the side are. */
  yLabel?: string;
  className?: string;
}

export type ChartProps = {
  [T in ChartType]: ChartOptions & {
    /** What kind of chart to draw. */
    type: T;
    /** A version of that type. The first one is used if you leave it out. */
    variant?: (typeof CHART_VARIANTS)[T][number];
  };
}[ChartType];

interface Entry {
  key: string;
  label: string;
  color: string;
}

interface TipRow {
  entry?: Entry;
  label: string;
  value: string;
  note?: string;
}

interface PlotProps {
  look: string;
  data: ChartRow[];
  x: string;
  shown: Entry[];
  focus: string | null;
  height: number;
  label: string;
  write: (value: number) => string;
  writeShort: (value: number) => string;
  writeX: (value: ChartRow[string]) => string;
}

// This order keeps neighbours apart for people with colour blindness.
const COLORS = [
  ["#f47230", "#e76624"],
  ["#257de0", "#338ced"],
  ["#00b894", "#00a888"],
  ["#f2a600", "#d28e05"],
  ["#ee7fac", "#e24d8b"],
  ["#008a17", "#0aac23"],
  ["#6a4ce2", "#9887ef"],
  ["#ec4647", "#eb6263"],
].map(([light, dark], at) => `var(--chart-${at + 1}, light-dark(${light}, ${dark}))`);
const OTHER = "color-mix(in srgb, currentColor 40%, transparent)";
const FADE = "transition-opacity duration-200";
const QUIET = "text-xs text-muted-foreground";

const numberIn = (value: ChartRow[string]) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const asWords = (key: string) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
const dimmed = (focus: string | null, key: string) => (focus && focus !== key ? 0.15 : 1);

/** Round numbers that cover the values. */
function ticksFor(values: number[], fromZero: boolean): number[] {
  let low = values.length ? Math.min(...values) : 0;
  let high = values.length ? Math.max(...values) : 1;
  if (fromZero || (low > 0 && low < high * 0.6)) low = Math.min(0, low);
  if (fromZero) high = Math.max(0, high);
  if (low === high) high = low + 1;
  const rough = (high - low) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const whole = values.every(Number.isInteger);
  const step =
    whole && rough < 1
      ? 1
      : ([1, 1.5, 2, 2.5, 3, 4, 5, 10]
          .map((n) => n * power)
          .find((n) => n >= rough * 0.999 && (!whole || Number.isInteger(n))) ?? 10 * power);
  const ticks: number[] = [];
  for (let at = Math.floor(low / step); ; at++) {
    ticks.push(Number((at * step).toPrecision(12)));
    if (at * step >= high) return ticks;
  }
}

/** Where each bar or band starts and ends. */
function spansOf(row: ChartRow, shown: Entry[], look: string): ([number, number] | null)[] {
  const values = shown.map((entry) => numberIn(row[entry.key]));
  if (look !== "stacked" && look !== "percent") {
    return values.map((value) =>
      value === null ? null : [Math.min(0, value), Math.max(0, value)],
    );
  }
  const total = values.reduce<number>((sum, value) => sum + Math.abs(value ?? 0), 0) || 1;
  let up = 0;
  let down = 0;
  return values.map((raw) => {
    const value = look === "percent" ? ((raw ?? 0) / total) * 100 : (raw ?? 0);
    if (value < 0) {
      down += value;
      return [down, down - value];
    }
    up += value;
    return [up - value, up];
  });
}

/** A line through points. The smooth one never goes past a point, so it shows no value that isn't there. */
function pathThrough(points: [number, number][], look: string): string {
  const [first, ...rest] = points;
  if (!first) return "";
  const start = `${first[0]},${first[1]}`;
  if (look === "step") {
    return (
      start + rest.map(([x, y], at) => `H${((points[at]?.[0] ?? x) + x) / 2}V${y}H${x}`).join("")
    );
  }
  if (look === "linear" || points.length < 3)
    return start + rest.map(([x, y]) => `L${x},${y}`).join("");
  const slopes = rest.map(([x, y], at) => {
    const [px, py] = points[at] as [number, number];
    return (y - py) / (x - px);
  });
  const tangents = points.map((_, at) => {
    const before = slopes[at - 1];
    const after = slopes[at];
    if (before === undefined || after === undefined) return before ?? after ?? 0;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return (
    start +
    rest
      .map(([x, y], at) => {
        const [px, py] = points[at] as [number, number];
        const third = (x - px) / 3;
        return `C${px + third},${py + third * (tangents[at] ?? 0)} ${x - third},${y - third * (tangents[at + 1] ?? 0)} ${x},${y}`;
      })
      .join("")
  );
}

/** Which point is being read, by pointer or with the arrow keys. */
function useReading(count: number, comparable = false, rowLength = 1) {
  const [at, setAt] = React.useState<number | null>(null);
  const [from, setFrom] = React.useState<number | null>(null);
  const [mode, setMode] = React.useState<"" | "dragging" | "held">("");
  const clear = () => {
    setAt(null);
    setFrom(null);
    setMode("");
  };
  const current = at === null || at >= count ? null : at;

  const bind = (find: (event: React.PointerEvent<HTMLElement>, box: DOMRect) => number | null) => {
    const read = (event: React.PointerEvent<HTMLElement>) =>
      find(event, event.currentTarget.getBoundingClientRect());
    return {
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        if (mode !== "held") setAt(read(event));
      },
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        const next = read(event);
        setAt(next);
        setFrom(null);
        setMode("");
        if (!comparable || event.pointerType !== "mouse" || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setFrom(next);
        setMode("dragging");
      },
      onPointerUp: () => {
        if (mode !== "dragging") return;
        if (from === at) setFrom(null);
        setMode(from === at ? "" : "held");
      },
      onPointerCancel: clear,
      onPointerLeave: () => {
        if (mode !== "dragging") clear();
      },
    };
  };

  const keys = {
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(":focus-visible")) setAt((now) => now ?? count - 1);
    },
    onBlur: clear,
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") return clear();
      const now = current ?? count - 1;
      const next = {
        ArrowLeft: now - 1,
        ArrowRight: now + 1,
        ArrowUp: now - rowLength,
        ArrowDown: now + rowLength,
        Home: 0,
        End: count - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      setMode("");
      setFrom(comparable && event.shiftKey ? (from ?? now) : null);
      if (next >= 0 && next < count) setAt(next);
    },
  };

  const slider = (label: string, words: string) => ({
    role: "slider" as const,
    tabIndex: 0,
    "aria-label": label,
    "aria-valuemin": 1,
    "aria-valuemax": count,
    "aria-valuenow": (current ?? count - 1) + 1,
    "aria-valuetext": words,
    ...keys,
  });

  return { at: current, from: from === at ? null : from, bind, slider };
}

const spoken = (title: string, rows: TipRow[]) =>
  `${title}. ${rows.map((row) => `${row.label}: ${row.value}${row.note ? `, ${row.note}` : ""}`).join(". ")}`;

function Key({ color, line }: { color: string; line?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn("shrink-0", line ? "h-0.5 w-3 rounded-full" : "size-2.5 rounded-[3px]")}
      style={{ background: color }}
    />
  );
}

function Tip({
  left,
  top,
  title,
  rows,
}: {
  left: number;
  top?: number;
  title: string;
  rows: TipRow[];
}) {
  const flip = left > 50;
  return (
    <div
      aria-hidden
      className="ui-pop pointer-events-none absolute z-10 grid min-w-32 gap-1.5 rounded-lg border border-border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-lg transition-[left,top,transform] duration-100 ease-out motion-reduce:transition-none"
      style={{
        left: `${left}%`,
        top: top === undefined ? 0 : `${clamp(top, 0, 100)}%`,
        transform: `translate(${flip ? "calc(-100% - 0.75rem)" : "0.75rem"}, ${top === undefined ? "0" : `${-clamp(top, 0, 100)}%`})`,
      }}
    >
      <span className="whitespace-nowrap font-medium">{title}</span>
      {rows.map((row) => (
        <span
          key={row.label}
          className="grid grid-cols-[0.75rem_1fr_auto] items-center gap-x-2 whitespace-nowrap"
        >
          {row.entry ? <Key color={row.entry.color} line /> : <span />}
          <span className="text-muted-foreground">{row.label}</span>
          <span className="pl-3 text-right font-semibold tabular-nums">
            {row.value}
            {row.note && (
              <span className="pl-1.5 font-normal text-muted-foreground">{row.note}</span>
            )}
          </span>
        </span>
      ))}
    </div>
  );
}

function Goal({ at, text }: { at: number; text: string }) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-current/60"
      style={{ bottom: `${at}%` }}
    >
      <span className="ui-pop absolute right-0 bottom-1 rounded border border-border bg-popover px-1.5 py-0.5 text-xs text-popover-foreground">
        {text}
      </span>
    </div>
  );
}

/** The grid, the numbers up the side and whatever goes along the bottom, around a drawing. */
function Frame({
  axes,
  height,
  ticks,
  place,
  write,
  yLabel,
  bottom,
  children,
}: {
  axes: boolean;
  height: number;
  ticks: number[];
  place: (value: number) => number;
  write: (value: number) => string;
  yLabel?: string;
  bottom: React.ReactNode;
  children: React.ReactNode;
}) {
  if (!axes) return <div style={{ height }}>{children}</div>;
  const names = ticks.map(write);
  const longest = names.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <div>
      {yLabel && <p className={cn(QUIET, "mb-3")}>{yLabel}</p>}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 pt-2">
        <div aria-hidden className={cn(QUIET, "relative text-right tabular-nums")}>
          <span className="invisible">{longest}</span>
          {ticks.map((tick, at) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 whitespace-nowrap leading-none"
              style={{ bottom: `${place(tick)}%` }}
            >
              {names[at]}
            </span>
          ))}
        </div>
        <div className="relative" style={{ height }}>
          {ticks.map((tick) => (
            <span
              key={tick}
              aria-hidden
              className={cn(
                "absolute inset-x-0 border-t border-current",
                tick === 0 ? "opacity-30" : "opacity-10",
              )}
              style={{ bottom: `${place(tick)}%` }}
            />
          ))}
          {children}
        </div>
        <div aria-hidden className={cn(QUIET, "relative col-start-2 mt-3 h-4")}>
          {bottom}
        </div>
      </div>
    </div>
  );
}

function Along({ at, children, quiet }: { at: number; children: string; quiet?: boolean }) {
  return (
    <span
      className={cn("absolute whitespace-nowrap leading-none", quiet && "@max-lg:hidden")}
      style={{ left: `${at}%`, transform: `translateX(-${at <= 1 ? 0 : at >= 99 ? 100 : 50}%)` }}
    >
      {children}
    </span>
  );
}

function Cartesian({
  bars,
  filled,
  axes,
  goal,
  yLabel,
  ...props
}: PlotProps & {
  bars: boolean;
  filled: boolean;
  axes: boolean;
  goal?: ChartOptions["goal"];
  yLabel?: string;
}) {
  const { look, data, x, shown, focus, height, label, write, writeShort, writeX } = props;
  const count = data.length;
  const piled = look === "stacked" || look === "percent";
  const reading = useReading(count, !bars);
  const spans = data.map((row) => spansOf(row, shown, look));

  const values =
    filled || bars
      ? spans.flat().flatMap((span) => span ?? [])
      : data.flatMap((row) => shown.flatMap((entry) => numberIn(row[entry.key]) ?? []));
  const ticks =
    look === "percent"
      ? [0, 25, 50, 75, 100]
      : ticksFor(goal ? [...values, goal.value] : values, filled || bars);
  const low = ticks[0] ?? 0;
  const high = ticks.at(-1) ?? 1;
  const up = (value: number) => ((value - low) / (high - low)) * 100;
  const along = (at: number) =>
    bars ? ((at + 0.5) / count) * 100 : count > 1 ? (at / (count - 1)) * 100 : 50;

  const step = Math.ceil(count / 8);
  const named = data.map((_, at) => at).filter((at) => at % step === 0);
  const crowded = named.map((index) => writeX(data[index]?.[x])).join("").length > 30;

  const topOf = (row: number, column: number) => {
    const value = numberIn(data[row]?.[shown[column]?.key ?? ""]);
    return piled ? (spans[row]?.[column]?.[1] ?? null) : value;
  };

  const tipRows = (at: number): TipRow[] => {
    const start = reading.from === null ? null : Math.min(reading.from, at);
    const end = Math.max(reading.from ?? at, at);
    const rows = shown.map((entry): TipRow => {
      const value = numberIn(data[end]?.[entry.key]);
      if (value === null) return { entry, label: entry.label, value: "–" };
      if (start !== null) {
        const before = numberIn(data[start]?.[entry.key]);
        if (before === null) return { entry, label: entry.label, value: "–" };
        const change = value - before;
        const share = before ? Math.round((change / Math.abs(before)) * 100) : null;
        return {
          entry,
          label: entry.label,
          value: `${change > 0 ? "+" : ""}${write(change)}`,
          note: share === null ? undefined : `${share > 0 ? "+" : ""}${share}%`,
        };
      }
      const total = shown.reduce(
        (sum, { key }) => sum + Math.abs(numberIn(data[at]?.[key]) ?? 0),
        0,
      );
      const note =
        look === "percent" && total ? `${Math.round((value / total) * 100)}%` : undefined;
      return { entry, label: entry.label, value: write(value), note };
    });
    if (look === "stacked" && shown.length > 1 && start === null) {
      const total = shown.reduce((sum, { key }) => sum + (numberIn(data[at]?.[key]) ?? 0), 0);
      rows.push({ label: "Total", value: write(total) });
    }
    if (goal && start === null) rows.push({ label: goal.label, value: write(goal.value) });
    return rows;
  };
  const titleAt = (at: number) => {
    const name = (index: number) => writeX(data[index]?.[x]);
    if (reading.from === null) return name(at);
    return `${name(Math.min(reading.from, at))} – ${name(Math.max(reading.from, at))}`;
  };

  const { at } = reading;
  const read = at ?? count - 1;

  return (
    <Frame
      axes={axes}
      height={height}
      ticks={ticks}
      place={up}
      write={look === "percent" ? (value) => `${value}%` : writeShort}
      yLabel={yLabel}
      bottom={named.map((index, order) => (
        <Along key={index} at={along(index)} quiet={crowded && order % 2 === 1}>
          {writeX(data[index]?.[x])}
        </Along>
      ))}
    >
      <div
        className={cn(
          "absolute inset-0 touch-pan-y select-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
          !axes && "relative h-full",
        )}
        {...reading.slider(label, spoken(titleAt(read), tipRows(read)))}
        {...reading.bind((event, box) => {
          const share = (event.clientX - box.left) / box.width;
          return clamp(
            bars ? Math.floor(share * count) : Math.round(share * (count - 1)),
            0,
            count - 1,
          );
        })}
      >
        {bars ? (
          data.map((_, index) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat, and rows keep their place
              key={index}
              className={cn("absolute inset-y-0 flex justify-center gap-0.5", FADE)}
              style={{
                left: `${((index + 0.1) / count) * 100}%`,
                width: `${80 / count}%`,
                opacity: at === null || at === index ? 1 : 0.4,
              }}
            >
              {(piled ? [shown] : shown.map((entry) => [entry])).map((column) => (
                <div
                  key={column[0]?.key}
                  className={cn(
                    "relative flex-1",
                    shown.length > 1 && !piled ? "max-w-6" : "max-w-9",
                  )}
                >
                  {column.map((entry) => {
                    const span = spans[index]?.[shown.indexOf(entry)];
                    if (!span || span[0] === span[1]) return null;
                    const others = piled ? (spans[index] ?? []) : [span];
                    const top =
                      span[1] > 0 && others.every((other) => !other || other[1] <= span[1]);
                    const under =
                      span[0] < 0 && others.every((other) => !other || other[0] >= span[0]);
                    return (
                      <div
                        key={entry.key}
                        className={cn(
                          "ui-bar absolute inset-x-0 min-h-px transition-[bottom,height,opacity] duration-300 motion-reduce:transition-none",
                          top && "rounded-t-[4px]",
                          under && "rounded-b-[4px]",
                          span[1] <= 0 ? "ui-chart-drop" : "ui-chart-grow",
                        )}
                        style={{
                          backgroundColor: entry.color,
                          bottom: `${up(span[0])}%`,
                          height: `calc(${up(span[1]) - up(span[0])}% - ${piled && !top ? 2 : 0}px)`,
                          opacity: dimmed(focus, entry.key),
                          animationDelay: `${Math.min(index * 25, 400)}ms`,
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          ))
        ) : (
          <>
            <div aria-hidden className="ui-chart-draw absolute inset-0">
              {shown.map((entry, column) => {
                const runs: number[][] = [[]];
                data.forEach((_, index) => {
                  if (topOf(index, column) === null) runs.push([]);
                  else runs.at(-1)?.push(index);
                });
                const lines = runs
                  .filter((run) => run.length > 0)
                  .map((run) => {
                    const edge = (pick: (index: number) => number, order: number[]) =>
                      pathThrough(
                        order.map((index) => [along(index), 100 - up(pick(index))]),
                        piled || look === "dots" ? (look === "dots" ? "linear" : "smooth") : look,
                      );
                    const line = edge((index) => topOf(index, column) ?? 0, run);
                    const base = edge(
                      (index) => (piled ? (spans[index]?.[column]?.[0] ?? 0) : 0),
                      [...run].reverse(),
                    );
                    return { line: `M${line}`, area: `M${line}L${base}Z` };
                  });
                const box = {
                  viewBox: "0 0 100 100",
                  preserveAspectRatio: "none",
                  style: { color: entry.color, opacity: dimmed(focus, entry.key) },
                };
                return (
                  <React.Fragment key={entry.key}>
                    {filled && (
                      <svg
                        {...box}
                        className={cn(
                          "absolute inset-0 size-full",
                          FADE,
                          !piled && "[mask-image:linear-gradient(#000,rgb(0_0_0/0.08))]",
                        )}
                      >
                        <title>{entry.label}</title>
                        <path
                          d={lines.map((run) => run.area).join("")}
                          fill="currentColor"
                          className="transition-[d] duration-300 motion-reduce:transition-none"
                          opacity={piled ? 0.55 : 0.45}
                        />
                      </svg>
                    )}
                    <svg
                      {...box}
                      className={cn("absolute inset-0 size-full overflow-visible", FADE)}
                    >
                      <title>{entry.label}</title>
                      <path
                        d={lines.map((run) => run.line).join("")}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        className="ui-chart-line transition-[d] duration-300 motion-reduce:transition-none"
                      />
                    </svg>
                  </React.Fragment>
                );
              })}
            </div>
            {reading.from !== null && at !== null && (
              <div
                className="absolute inset-y-0 border-x border-current/30 bg-current/8"
                style={{
                  left: `${along(Math.min(reading.from, at))}%`,
                  width: `${along(Math.abs(reading.from - at))}%`,
                }}
              />
            )}
            {at !== null && reading.from === null && (
              <div
                className="absolute inset-y-0 w-px bg-current/30"
                style={{ left: `${along(at)}%` }}
              />
            )}
            {shown.map((entry, column) =>
              data.map((_, index) => {
                const value = topOf(index, column);
                const picked = index === at || index === reading.from;
                const resting = look === "dots" || (at === null && !filled && index === count - 1);
                if (value === null || !(picked || resting)) return null;
                return (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat, and points keep their place
                    key={`${entry.key}${index}`}
                    className={cn(
                      "absolute -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-card",
                      picked ? "size-2.5" : "size-2",
                      FADE,
                    )}
                    style={{
                      left: `${along(index)}%`,
                      bottom: `${up(value)}%`,
                      background: entry.color,
                      opacity: dimmed(focus, entry.key),
                    }}
                  />
                );
              }),
            )}
          </>
        )}
        {goal && look !== "percent" && (
          <Goal at={up(goal.value)} text={`${goal.label} ${write(goal.value)}`} />
        )}
        {at !== null && <Tip left={along(at)} title={titleAt(at)} rows={tipRows(at)} />}
      </div>
    </Frame>
  );
}

function HorizontalBars({
  data,
  x,
  shown,
  focus,
  write,
  writeX,
  goal,
}: PlotProps & { goal?: ChartOptions["goal"] }) {
  const values = data.flatMap((row) =>
    shown.map((entry) => Math.abs(numberIn(row[entry.key]) ?? 0)),
  );
  const most = Math.max(...values, goal?.value ?? 0) || 1;
  const longest = values.map(write).reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <dl className="grid grid-cols-[fit-content(40%)_minmax(0,1fr)] items-center gap-x-4 gap-y-3">
      {data.map((row, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat, and rows keep their place
        <React.Fragment key={index}>
          <dt className="truncate text-sm">{writeX(row[x])}</dt>
          <dd className="grid gap-0.5">
            {shown.map((entry) => {
              const value = numberIn(row[entry.key]);
              return (
                <span
                  key={entry.key}
                  className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5", FADE)}
                  style={{ opacity: dimmed(focus, entry.key) }}
                >
                  <span className={cn("relative", shown.length > 1 ? "h-3" : "h-5")}>
                    <span
                      aria-hidden
                      className="ui-bar ui-chart-widen absolute inset-y-0 left-0 min-w-px rounded-r-[4px] transition-[width] duration-300 motion-reduce:transition-none"
                      style={{
                        backgroundColor: entry.color,
                        width: `${(Math.abs(value ?? 0) / most) * 100}%`,
                        animationDelay: `${Math.min(index * 40, 400)}ms`,
                      }}
                    />
                    {goal && (
                      <span
                        aria-hidden
                        className="absolute -inset-y-1 border-l-[1.5px] border-dashed border-current/60"
                        style={{ left: `${(goal.value / most) * 100}%` }}
                      />
                    )}
                  </span>
                  <span className="relative text-right text-xs font-medium tabular-nums">
                    <span aria-hidden className="invisible">
                      {longest}
                    </span>
                    <span className="absolute inset-0">
                      {shown.length > 1 && <span className="sr-only">{entry.label}: </span>}
                      {value === null ? "–" : write(value)}
                    </span>
                  </span>
                </span>
              );
            })}
          </dd>
        </React.Fragment>
      ))}
      {goal && (
        <p className={cn(QUIET, "col-start-2")}>
          Dashed line: {goal.label}, {write(goal.value)}
        </p>
      )}
    </dl>
  );
}

const pointAt = (angle: number, radius: number): [number, number] => [
  Number((Math.sin(angle) * radius).toFixed(3)),
  Number((-Math.cos(angle) * radius).toFixed(3)),
];

/** A slice with an even gap on both sides. Its stroke, in the same colour, rounds the corners. */
function slicePath(start: number, end: number, inner: number, outer: number): string {
  const gap = 1.4;
  const middle = (start + end) / 2;
  const half = (end - start) / 2;
  const edge = (radius: number) => Math.max(0.004, half - gap / radius);
  const wide = edge(outer);
  const [ax, ay] = pointAt(middle - wide, outer);
  const [bx, by] = pointAt(middle + wide, outer);
  const arc = `M${ax},${ay}A${outer},${outer} 0 ${wide > Math.PI / 2 ? 1 : 0} 1 ${bx},${by}`;
  if (inner === 0) {
    const tip = half < Math.PI / 2 ? Math.min(gap / Math.sin(half), outer * 0.9) : gap;
    return `${arc}L${pointAt(middle, tip).join()}Z`;
  }
  const narrow = edge(inner);
  return `${arc}L${pointAt(middle + narrow, inner).join()}A${inner},${inner} 0 ${narrow > Math.PI / 2 ? 1 : 0} 0 ${pointAt(middle - narrow, inner).join()}Z`;
}

function Middle({ value, label, low }: { value: string; label: string; low?: boolean }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-[22%] flex flex-col items-center text-center",
        low ? "bottom-0" : "top-1/2 -translate-y-1/2",
      )}
    >
      <span className="text-2xl font-semibold tracking-tight">{value}</span>
      <span className="line-clamp-2 text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function Pie({
  look,
  label,
  slices,
  total,
  focus,
  height,
  onFocus,
  write,
}: {
  look: string;
  label: string;
  slices: (Entry & { value: number })[];
  total: number;
  focus: string | null;
  height: number;
  onFocus: (key: string | null) => void;
  write: (value: number) => string;
}) {
  const half = look === "half";
  const inner = look === "pie" ? 0 : 33;
  const sweep = half ? Math.PI : Math.PI * 2;
  const picked = slices.find((slice) => slice.key === focus);
  let turned = half ? -Math.PI / 2 : 0;
  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: half ? height * 1.7 : height }}>
      <svg
        viewBox={half ? "-52 -52 104 54" : "-52 -52 104 104"}
        className="ui-chart-spin block w-full overflow-visible"
        role="img"
        aria-label={label}
      >
        {total === 0 && (
          <path
            d={half ? "M-41,0A41,41 0 0 1 41,0" : "M0,-41A41,41 0 1 1 0,41A41,41 0 1 1 0,-41Z"}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeWidth={16}
          />
        )}
        {slices.map((slice) => {
          if (slice.value === 0) return null;
          const start = turned;
          turned += (slice.value / (total || 1)) * sweep;
          const [dx, dy] = pointAt(
            (start + turned) / 2,
            slice.key === focus && slices.length > 1 ? 1.8 : 0,
          );
          const alone = slice.value === total && !half;
          return (
            <path
              key={slice.key}
              d={
                alone
                  ? `M0,-49A49,49 0 1 1 0,49A49,49 0 1 1 0,-49Z${inner ? `M0,-${inner}A${inner},${inner} 0 1 0 0,${inner}A${inner},${inner} 0 1 0 0,-${inner}Z` : ""}`
                  : slicePath(start, turned, inner && inner + 1, 48)
              }
              fillRule="evenodd"
              fill={slice.color}
              stroke={slice.color}
              strokeWidth={alone ? 0 : 2}
              strokeLinejoin="round"
              opacity={focus && focus !== slice.key ? 0.35 : 1}
              transform={`translate(${dx} ${dy})`}
              className="ui-chart-line transition-[opacity,transform] duration-200"
              onPointerEnter={() => onFocus(slice.key)}
              onPointerLeave={() => onFocus(null)}
            />
          );
        })}
      </svg>
      {look !== "pie" && (
        <Middle low={half} value={write(picked?.value ?? total)} label={picked?.label ?? "Total"} />
      )}
    </div>
  );
}

function Rings({
  slices,
  most,
  focus,
  height,
  label,
  onFocus,
  write,
}: {
  slices: (Entry & { value: number })[];
  most: number;
  focus: string | null;
  height: number;
  label: string;
  onFocus: (key: string | null) => void;
  write: (value: number) => string;
}) {
  const room = Math.min(11, 34 / Math.max(1, slices.length));
  const thick = room * 0.72;
  const picked = slices.find((slice) => slice.key === focus) ?? slices[0];
  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: height }}>
      <svg
        viewBox="-50 -50 100 100"
        className="block w-full -rotate-90"
        role="img"
        aria-label={label}
      >
        {slices.map((slice, at) => {
          const radius = 50 - thick / 2 - at * room;
          return (
            <g
              key={slice.key}
              fill="none"
              stroke={slice.color}
              strokeWidth={thick}
              opacity={dimmed(focus, slice.key) === 1 ? 1 : 0.35}
              className={FADE}
              onPointerEnter={() => onFocus(slice.key)}
              onPointerLeave={() => onFocus(null)}
            >
              <circle r={radius} opacity={0.16} />
              {slice.value > 0 && (
                <circle
                  r={radius}
                  pathLength={100}
                  strokeLinecap="round"
                  strokeDasharray={`${clamp((slice.value / most) * 100, 0.01, 100)} 100`}
                  className="ui-chart-ring ui-chart-line transition-[stroke-dasharray] duration-300 motion-reduce:transition-none"
                />
              )}
            </g>
          );
        })}
      </svg>
      {picked && slices.length < 5 && <Middle value={write(picked.value)} label={picked.label} />}
    </div>
  );
}

const MARKS = 41;

function Gauge({
  value,
  most,
  name,
  color,
  height,
  label,
  write,
}: {
  value: number;
  most: number;
  name: string;
  color: string;
  height: number;
  label: string;
  write: (value: number) => string;
}) {
  const lit = Math.round(clamp(value / most, 0, 1) * MARKS);
  return (
    <div
      role="img"
      aria-label={`${label}. ${name}: ${write(value)} of ${write(most)}`}
      className="relative mx-auto w-full"
      style={{ maxWidth: height * 1.15 }}
    >
      <svg viewBox="-50 -50 100 78" className="block w-full" aria-hidden>
        {Array.from({ length: MARKS }, (_, at) => {
          const angle = ((at / (MARKS - 1)) * 240 - 120) * (Math.PI / 180);
          const [x1, y1] = pointAt(angle, 38);
          const [x2, y2] = pointAt(angle, 48);
          const on = at < lit;
          return (
            <line
              key={angle}
              {...{ x1, y1, x2, y2 }}
              stroke={on ? color : "currentColor"}
              strokeOpacity={on ? 1 : 0.15}
              strokeWidth={2.4}
              strokeLinecap="round"
              className={on ? "ui-chart-lit ui-chart-line" : undefined}
              style={{ animationDelay: `${at * 14}ms` }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-x-[20%] top-[38%] flex flex-col items-center text-center">
        <span className="text-4xl font-semibold tracking-tight">{write(value)}</span>
        <span className="text-xs text-muted-foreground">{name}</span>
      </div>
      <p className="mx-auto flex max-w-[76%] justify-between text-xs text-muted-foreground tabular-nums">
        <span>{write(0)}</span>
        <span>{write(most)}</span>
      </p>
    </div>
  );
}

function Radar({ look, data, x, shown, focus, height, label, write, writeX }: PlotProps) {
  const count = data.length;
  const reading = useReading(count);
  const ticks = ticksFor(
    data.flatMap((row) => shown.flatMap((entry) => numberIn(row[entry.key]) ?? [])),
    true,
  ).filter((tick) => tick >= 0);
  const most = ticks.at(-1) || 1;
  const angle = (at: number) => (at / count) * Math.PI * 2;
  const shape = (radius: (at: number) => number) =>
    data.map((_, at) => pointAt(angle(at), radius(at)).join()).join(" ");
  const rows = (at: number) =>
    shown.map((entry): TipRow => {
      const value = numberIn(data[at]?.[entry.key]);
      return { entry, label: entry.label, value: value === null ? "–" : write(value) };
    });
  const { at } = reading;
  const read = at ?? count - 1;
  const [px, py] = at === null ? [0, 0] : pointAt(angle(at), 50);

  return (
    <div className="px-14 py-7">
      <div
        className="relative mx-auto aspect-square w-full rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring"
        style={{ maxWidth: height - 56 }}
        {...reading.slider(label, spoken(writeX(data[read]?.[x]), rows(read)))}
        {...reading.bind((event, box) => {
          const turn = Math.atan2(
            event.clientX - box.left - box.width / 2,
            box.top + box.height / 2 - event.clientY,
          );
          return (Math.round((turn / (Math.PI * 2)) * count) + count) % count;
        })}
      >
        <svg
          viewBox="-50 -50 100 100"
          className="absolute inset-0 size-full overflow-visible"
          aria-hidden
        >
          {ticks.slice(1).map((tick) => (
            <polygon
              key={tick}
              points={shape(() => (tick / most) * 50)}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.14}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {data.map((_, index) => {
            const [x2, y2] = pointAt(angle(index), 50);
            return (
              <line
                key={`${x2},${y2}`}
                {...{ x2, y2 }}
                stroke="currentColor"
                strokeOpacity={index === at ? 0.5 : 0.14}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
          <g className="ui-chart-pop">
            {shown.map((entry) => (
              <polygon
                key={entry.key}
                points={shape(
                  (index) => (Math.max(0, numberIn(data[index]?.[entry.key]) ?? 0) / most) * 50,
                )}
                fill={look === "line" ? "none" : entry.color}
                fillOpacity={0.2}
                stroke={entry.color}
                strokeWidth={2}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                opacity={dimmed(focus, entry.key)}
                className={cn("ui-chart-line", FADE)}
              />
            ))}
          </g>
          {at !== null &&
            shown.map((entry) => {
              const [cx, cy] = pointAt(
                angle(at),
                (Math.max(0, numberIn(data[at]?.[entry.key]) ?? 0) / most) * 50,
              );
              return <circle key={entry.key} {...{ cx, cy }} r={2} fill={entry.color} />;
            })}
        </svg>
        {data.map((row, index) => {
          const [lx, ly] = pointAt(angle(index), 50);
          const side = Math.abs(lx) < 1 ? 50 : lx > 0 ? 0 : 100;
          return (
            <span
              key={`${lx},${ly}`}
              aria-hidden
              className={cn(
                "absolute whitespace-nowrap px-2 py-1.5 text-xs",
                index === at ? "text-foreground" : "text-muted-foreground",
              )}
              style={{
                left: `${50 + lx}%`,
                top: `${50 + ly}%`,
                transform: `translate(-${side}%, -${50 - ly}%)`,
              }}
            >
              {writeX(row[x])}
            </span>
          );
        })}
        {at !== null && (
          <Tip left={50 + px / 2} top={50 + py / 2} title={writeX(data[at]?.[x])} rows={rows(at)} />
        )}
      </div>
    </div>
  );
}

function Scatter({
  look,
  data,
  x,
  shown,
  focus,
  height,
  label,
  write,
  writeShort,
  writeX,
  goal,
  size,
  name,
  xLabel = asWords(x),
  yLabel,
}: PlotProps & Pick<ChartOptions, "goal" | "size" | "name" | "xLabel" | "yLabel">) {
  const points = data
    .flatMap((row) =>
      shown.flatMap((entry) => {
        const across = numberIn(row[x]);
        const value = numberIn(row[entry.key]);
        return across === null || value === null ? [] : [{ row, entry, across, value }];
      }),
    )
    .sort((a, b) => a.across - b.across);
  const reading = useReading(points.length);
  const xTicks = ticksFor(
    points.map((point) => point.across),
    false,
  );
  const yTicks = ticksFor(
    [...points.map((point) => point.value), ...(goal ? [goal.value] : [])],
    false,
  );
  const share = (ticks: number[], value: number) => {
    const low = ticks[0] ?? 0;
    return ((value - low) / ((ticks.at(-1) ?? 1) - low)) * 100;
  };
  const sizes = points.map((point) => (size && numberIn(point.row[size])) || 0);
  const biggest = Math.max(...sizes, 1);
  const width = (at: number) =>
    look === "bubble" ? 8 + Math.sqrt((sizes[at] ?? 0) / biggest) * 36 : 10;

  const { at } = reading;
  const rows = (index: number): TipRow[] => {
    const point = points[index];
    if (!point) return [];
    const amount = size ? numberIn(point.row[size]) : null;
    return [
      { label: xLabel, value: writeX(point.across) },
      { entry: point.entry, label: yLabel ?? point.entry.label, value: write(point.value) },
      ...(size && amount !== null ? [{ label: asWords(size), value: writeX(amount) }] : []),
    ];
  };
  const title = (index: number) => {
    const point = points[index];
    return String((name && point?.row[name]) || point?.entry.label || "");
  };
  const read = at ?? points.length - 1;
  const point = at === null ? undefined : points[at];

  return (
    <>
      <Frame
        axes
        height={height}
        ticks={yTicks}
        place={(value) => share(yTicks, value)}
        write={writeShort}
        yLabel={yLabel}
        bottom={xTicks.map((tick) => (
          <Along key={tick} at={share(xTicks, tick)}>
            {writeX(tick)}
          </Along>
        ))}
      >
        <div
          className="absolute inset-0 touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          {...reading.slider(label, spoken(title(read), rows(read)))}
          {...reading.bind((event, box) => {
            let best: number | null = null;
            let nearest = 40;
            points.forEach((candidate, index) => {
              const dx =
                event.clientX - box.left - (share(xTicks, candidate.across) / 100) * box.width;
              const dy =
                box.bottom - event.clientY - (share(yTicks, candidate.value) / 100) * box.height;
              const distance = Math.hypot(dx, dy);
              if (distance < nearest) {
                nearest = distance;
                best = index;
              }
            });
            return best;
          })}
        >
          {goal && (
            <Goal at={share(yTicks, goal.value)} text={`${goal.label} ${write(goal.value)}`} />
          )}
          {points.map((dot, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: points may repeat, and they keep their place
              key={index}
              className={cn(
                "ui-dot ui-chart-pop absolute rounded-full ring-2 ring-card transition-[opacity,scale] duration-200",
                index === at && "z-1 scale-115",
              )}
              style={{
                width: width(index),
                height: width(index),
                left: `${share(xTicks, dot.across)}%`,
                bottom: `${share(yTicks, dot.value)}%`,
                margin: `0 0 ${-width(index) / 2}px ${-width(index) / 2}px`,
                backgroundColor: dot.entry.color,
                opacity: Math.min(
                  dimmed(focus, dot.entry.key),
                  at === null || at === index ? 0.85 : 0.4,
                ),
              }}
            />
          ))}
          {at !== null && point && (
            <Tip
              left={share(xTicks, point.across)}
              top={100 - share(yTicks, point.value)}
              title={title(at)}
              rows={rows(at)}
            />
          )}
        </div>
      </Frame>
      <p className={cn(QUIET, "mt-2 text-center")}>{xLabel}</p>
    </>
  );
}

const LEVELS = [10, 30, 52, 76, 100];

function Heatmap({ look, data, x, shown, label, write, writeX }: PlotProps) {
  const across = shown.length;
  const reading = useReading(data.length * across, false, across);
  const values = data.flatMap((row) => shown.map((entry) => numberIn(row[entry.key])));
  const known = values.filter((value) => value !== null);
  const low = Math.min(...known, 0);
  const high = Math.max(...known, low + 1);
  const color = shown[0]?.color ?? OTHER;
  const levelOf = (value: number) => clamp(Math.ceil(((value - low) / (high - low)) * 5) - 1, 0, 4);
  const paint = (level: number) => `color-mix(in oklab, ${color} ${LEVELS[level]}%, transparent)`;
  const every = Math.ceil(across / 8);

  const { at } = reading;
  const describe = (index: number) => {
    const value = values[index];
    return {
      title: `${writeX(data[Math.floor(index / across)]?.[x])}, ${shown[index % across]?.label}`,
      rows: [{ label, value: value === null || value === undefined ? "–" : write(value) }],
    };
  };
  const now = describe(at ?? values.length - 1);

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
      <div aria-hidden className={cn(QUIET, "grid auto-rows-fr")}>
        {data.map((row, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat, and rows keep their place
          <span key={index} className="self-center whitespace-nowrap">
            {writeX(row[x])}
          </span>
        ))}
      </div>
      <div
        className="relative touch-pan-y rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        {...reading.slider(label, spoken(now.title, now.rows))}
        {...reading.bind((event, box) => {
          const column = clamp(
            Math.floor(((event.clientX - box.left) / box.width) * across),
            0,
            across - 1,
          );
          const row = clamp(
            Math.floor(((event.clientY - box.top) / box.height) * data.length),
            0,
            data.length - 1,
          );
          return row * across + column;
        })}
      >
        <div
          aria-hidden
          className="grid gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))` }}
        >
          {values.map((value, index) => {
            const level = value === null ? null : levelOf(value);
            const dots = look === "dots";
            return (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: cells keep their place
                key={index}
                className={cn(
                  "grid h-7 place-items-center rounded-[4px]",
                  index === at && "outline-2 outline-current/60",
                )}
                style={{
                  background:
                    level === null || dots
                      ? "color-mix(in srgb, currentColor 5%, transparent)"
                      : paint(level),
                }}
              >
                {dots && value !== null && value > low && (
                  <span
                    className="ui-dot ui-chart-pop aspect-square rounded-full"
                    style={{
                      backgroundColor: color,
                      height: `${20 + Math.sqrt((value - low) / (high - low)) * 65}%`,
                    }}
                  />
                )}
              </span>
            );
          })}
        </div>
        {at !== null && (
          <Tip
            left={(((at % across) + 0.5) / across) * 100}
            top={((Math.floor(at / across) + 0.5) / data.length) * 100}
            {...now}
          />
        )}
      </div>
      <div
        aria-hidden
        className={cn(QUIET, "col-start-2 grid gap-[3px]")}
        style={{ gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))` }}
      >
        {shown.map((entry, index) => (
          <span
            key={entry.key}
            className="w-0 min-w-full overflow-visible whitespace-nowrap text-center"
          >
            {index % every === 0 ? entry.label : ""}
          </span>
        ))}
      </div>
      <p className={cn(QUIET, "col-start-2 mt-2 flex items-center justify-end gap-2 tabular-nums")}>
        {write(low)}
        <span aria-hidden className="flex items-center gap-[3px]">
          {LEVELS.map((_, level) => (
            <span
              key={LEVELS[level]}
              className={look === "dots" ? "rounded-full" : "size-3 rounded-[3px]"}
              style={
                look === "dots"
                  ? { backgroundColor: color, width: 4 + level * 2.5, height: 4 + level * 2.5 }
                  : { background: paint(level) }
              }
            />
          ))}
        </span>
        {write(high)}
      </p>
    </div>
  );
}

function DataTable({
  data,
  lead,
  columns,
  write,
  writeX,
  label,
}: Pick<PlotProps, "data" | "write" | "writeX" | "label"> & { lead: string[]; columns: Entry[] }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: lets people scroll it with the keyboard
    <section aria-label={label} tabIndex={0} className="max-h-80 overflow-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            {lead.map((key) => (
              <th key={key} className="py-2 pr-4 font-medium">
                {asWords(key)}
              </th>
            ))}
            {columns.map((column) => (
              <th key={column.key} className="py-2 pl-4 text-right font-medium">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {data.map((row, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: names may repeat, and rows keep their place
            <tr key={index} className="border-b border-border/60 last:border-0">
              {lead.map((key) => (
                <th key={key} className="whitespace-nowrap py-2 pr-4 text-left font-normal">
                  {writeX(row[key])}
                </th>
              ))}
              {columns.map((column) => {
                const value = numberIn(row[column.key]);
                return (
                  <td key={column.key} className="py-2 pl-4 text-right">
                    {value === null ? "–" : write(value)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Up to eight slices. The smallest of a longer list go together in "Other". */
function slicesOf(data: ChartRow[], x: string, key: string, name: (row: ChartRow) => string) {
  const all = data.map((row, at) => ({
    key: `${at}:${row[x]}`,
    label: name(row),
    value: Math.max(0, numberIn(row[key]) ?? 0),
  }));
  const kept =
    all.length > 8 ? new Set([...all].sort((a, b) => b.value - a.value).slice(0, 7)) : new Set(all);
  const slices = all
    .filter((slice) => kept.has(slice))
    .map((slice, at) => ({ ...slice, color: COLORS[at] ?? OTHER }));
  const rest = all.filter((slice) => !kept.has(slice)).reduce((sum, slice) => sum + slice.value, 0);
  return rest > 0
    ? [...slices, { key: "other", label: "Other", value: rest, color: OTHER }]
    : slices;
}

export function Chart({
  type,
  variant,
  data,
  x,
  series,
  label,
  height = 280,
  format,
  dateFormat,
  locale = "en-US",
  goal,
  axes = true,
  max = 100,
  size,
  name,
  xLabel,
  yLabel,
  className,
}: ChartProps) {
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [focus, setFocus] = React.useState<string | null>(null);
  const [asTable, setAsTable] = React.useState(false);

  const look: string = variant ?? CHART_VARIANTS[type][0];
  const entries = series.map((item, at): Entry => {
    const given = typeof item === "string" ? { key: item } : item;
    return { label: asWords(given.key), color: COLORS[at] ?? OTHER, ...given };
  });

  const numbers = new Intl.NumberFormat(locale, format);
  const plain = new Intl.NumberFormat(locale);
  const short = new Intl.NumberFormat(locale, {
    ...format,
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  const write = (value: number) => numbers.format(value);
  const writeShort = (value: number) =>
    Math.abs(value) >= 10_000
      ? short.format(value)
      : Number.isInteger(value)
        ? new Intl.NumberFormat(locale, { ...format, minimumFractionDigits: 0 }).format(value)
        : numbers.format(value);
  const writeX = (value: ChartRow[string]) => {
    if (typeof value === "number") return type === "scatter" ? plain.format(value) : String(value);
    const [, day] = value?.match(/^\d{4}-\d{2}(-\d{2})?/) ?? [];
    const date = value && /^\d{4}-\d{2}(-\d{2}(T.*)?)?$/.test(value) ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) return value ?? "";
    const parts = dateFormat ?? (day ? { month: "short", day: "numeric" } : { month: "short" });
    return new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...parts }).format(date);
  };

  if (data.length === 0 || entries.length === 0) {
    return (
      <div
        className={cn("grid w-full place-items-center text-sm text-muted-foreground", className)}
        style={{ height }}
      >
        Nothing to show yet
      </div>
    );
  }

  const parts = type === "pie" || type === "radial";
  const slices = parts
    ? type === "radial"
      ? slicesOf(data.slice(0, look === "gauge" ? 1 : 6), x, entries[0]?.key ?? "", (row) =>
          writeX(row[x]),
        )
      : slicesOf(data, x, entries[0]?.key ?? "", (row) => writeX(row[x]))
    : [];
  const choices: Entry[] = parts ? slices : entries;
  const shown = choices.filter((entry) => !hidden.includes(entry.key));
  const shownSlices = slices.filter((slice) => !hidden.includes(slice.key));
  const total = shownSlices.reduce((sum, slice) => sum + slice.value, 0);
  const legend = type !== "heatmap" && look !== "gauge" && choices.length > 1;

  const toggle = (key: string) => {
    const next = hidden.includes(key) ? hidden.filter((other) => other !== key) : [...hidden, key];
    setHidden(next.length === choices.length ? [] : next);
    setFocus(null);
  };
  const plot: PlotProps = { look, data, x, shown, focus, height, label, write, writeShort, writeX };

  const legendButton = (entry: Entry, detail?: React.ReactNode) => {
    const off = hidden.includes(entry.key);
    return (
      <button
        key={entry.key}
        type="button"
        aria-pressed={!off}
        onClick={() => toggle(entry.key)}
        onPointerEnter={() => !off && setFocus(entry.key)}
        onPointerLeave={() => setFocus(null)}
        className={cn(
          "flex min-h-7 items-center gap-2 rounded-md px-1.5 text-left text-xs transition-opacity focus-visible:outline-2 focus-visible:outline-ring",
          off && "line-through opacity-45",
        )}
      >
        <Key color={entry.color} line={type === "line"} />
        {entry.label}
        {detail}
      </button>
    );
  };

  let drawing: React.ReactNode;
  if (type === "area" || type === "line" || (type === "bar" && look !== "horizontal")) {
    drawing = (
      <Cartesian
        {...plot}
        bars={type === "bar"}
        filled={type === "area"}
        {...{ axes, goal, yLabel }}
      />
    );
  } else if (type === "bar") drawing = <HorizontalBars {...plot} goal={goal} />;
  else if (type === "radar") drawing = <Radar {...plot} />;
  else if (type === "scatter") {
    drawing = <Scatter {...plot} {...{ goal, size, name, xLabel, yLabel }} />;
  } else if (type === "heatmap") drawing = <Heatmap {...plot} />;
  else if (look === "gauge") {
    drawing = (
      <Gauge
        value={slices[0]?.value ?? 0}
        most={max}
        name={slices[0]?.label ?? ""}
        color={entries[0]?.color ?? OTHER}
        {...{ height, label, write }}
      />
    );
  } else {
    drawing = (
      <div className="grid items-center gap-6 @md:grid-cols-[minmax(0,1fr)_minmax(9rem,0.8fr)]">
        {type === "pie" ? (
          <Pie
            slices={shownSlices}
            onFocus={setFocus}
            {...{ look, label, total, focus, height, write }}
          />
        ) : (
          <Rings
            slices={shownSlices}
            most={max}
            onFocus={setFocus}
            {...{ focus, height, label, write }}
          />
        )}
        <div className="grid gap-0.5">
          {slices.map((slice) =>
            legendButton(
              slice,
              <span className="ml-auto pl-3 font-medium tabular-nums">
                {write(slice.value)}
                {type === "pie" && !hidden.includes(slice.key) && total > 0 && (
                  <span className="inline-block w-10 text-right font-normal text-muted-foreground">
                    {Math.round((slice.value / total) * 100)}%
                  </span>
                )}
              </span>,
            ),
          )}
        </div>
      </div>
    );
  }

  return (
    <figure
      aria-label={label}
      className={cn("ui-chart @container relative m-0 w-full min-w-0 text-foreground", className)}
    >
      {axes && (
        <div
          className={cn(
            "relative z-1 flex items-start justify-between gap-4",
            parts ? "-mb-3" : legend ? "mb-3" : "mb-1",
            asTable && "mb-3",
          )}
        >
          <div className="-ml-1.5 flex flex-wrap gap-x-2">
            {legend && !parts && !asTable && choices.map((entry) => legendButton(entry))}
          </div>
          <button
            type="button"
            aria-pressed={asTable}
            onClick={() => setAsTable(!asTable)}
            className="flex h-7 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <svg
              viewBox="0 0 16 16"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              aria-hidden
            >
              <path
                d={
                  asTable
                    ? "M2.5 13.5h11M4.5 10.5v-3M8 10.5v-7M11.5 10.5v-5"
                    : "M2 4h12M2 8h12M2 12h12M6.5 4v8"
                }
              />
            </svg>
            {asTable ? "Chart" : "Table"}
          </button>
        </div>
      )}
      {asTable ? (
        <DataTable
          columns={parts ? entries.slice(0, 1) : entries}
          lead={name ? [name, x] : [x]}
          {...{ data, label, write, writeX }}
        />
      ) : (
        drawing
      )}
    </figure>
  );
}

export interface ChartDatum {
  label: string;
  value: number;
}

/** @deprecated Use `<Chart type="bar">`. */
export function BarChart({
  data,
  label = "Bar chart",
  height,
  className,
}: {
  data: ChartDatum[];
  label?: string;
  height?: number;
  className?: string;
}) {
  return (
    <Chart
      type="bar"
      data={data.map((row) => ({ ...row }))}
      x="label"
      series={["value"]}
      {...{ label, height, className }}
    />
  );
}
