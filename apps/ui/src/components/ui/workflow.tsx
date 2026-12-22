import type * as React from "react";
import { cn } from "@/lib/utils";

export type WorkflowStatus = "waiting" | "running" | "done" | "failed" | "skipped";

export interface WorkflowStep {
  id: string;
  title: string;
  /** A short second line, such as how long it took. */
  detail?: string;
  /** How far along it is. */
  status?: WorkflowStatus;
  /** The ids of the steps that have to finish first. */
  needs?: string[];
  /** Makes the step a link, such as to its log. */
  href?: string;
}

export interface WorkflowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The steps, in any order. `needs` decides where each one goes. */
  steps: WorkflowStep[];
}

interface Placed extends WorkflowStep {
  column: number;
  /** Middle of the step, in half rows from the top. */
  middle: number;
}

const EDGE = 9;

function columnsOf(steps: WorkflowStep[]): WorkflowStep[][] {
  const byId = new Map(steps.map((step) => [step.id, step]));
  const depths = new Map<string, number>();
  const depthOf = (step: WorkflowStep, above: string[]): number => {
    const known = depths.get(step.id);
    if (known !== undefined) return known;
    let depth = 0;
    for (const id of step.needs ?? []) {
      const parent = byId.get(id);
      if (!parent || id === step.id || above.includes(id)) continue;
      depth = Math.max(depth, depthOf(parent, [...above, step.id]) + 1);
    }
    depths.set(step.id, depth);
    return depth;
  };
  const columns: WorkflowStep[][] = [];
  for (const step of steps) {
    const depth = depthOf(step, []);
    columns[depth] = [...(columns[depth] ?? []), step];
  }
  return columns.filter(Boolean);
}

interface Slot {
  key: string;
  /** Keys of the slots that lead here, in the column before. */
  from: string[];
  step?: WorkflowStep;
}

/** The lane a line uses when it passes a column on its way to a step. */
const laneKey = (id: string, column: number) => `${id}@${column}`;

function place(steps: WorkflowStep[]) {
  const columns = columnsOf(steps);
  const columnOf = new Map(columns.flatMap((column, at) => column.map((step) => [step.id, at])));
  const slots: Slot[][] = columns.map((column) =>
    column.map((step) => ({ key: step.id, from: [], step })),
  );

  for (const own of slots.flat()) {
    const end = columnOf.get(own.key) ?? 0;
    for (const id of own.step?.needs ?? []) {
      const start = columnOf.get(id);
      if (start === undefined || start >= end) continue;
      let from = id;
      for (let column = start + 1; column < end; column++) {
        const key = laneKey(own.key, column);
        const lane = slots[column]?.find((slot) => slot.key === key);
        if (lane) lane.from.push(from);
        else slots[column]?.push({ key, from: [from] });
        from = key;
      }
      own.from.push(from);
    }
  }

  const lanes = Math.max(1, ...slots.map((column) => column.length));
  const middles = new Map<string, number>();
  for (const column of slots) {
    const pull = ({ from }: Slot) =>
      from.length ? from.reduce((sum, key) => sum + (middles.get(key) ?? 0), 0) / from.length : 0;
    const sorted = [...column].sort((one, other) => pull(one) - pull(other));
    sorted.forEach((slot, lane) => {
      middles.set(slot.key, lanes - column.length + lane * 2 + 1);
    });
  }

  const placed = new Map<string, Placed>();
  columns.forEach((column, at) => {
    for (const step of column) {
      placed.set(step.id, { ...step, column: at, middle: middles.get(step.id) ?? 1 });
    }
  });
  return { placed, middles, lanes, width: columns.length };
}

function lineBetween(from: Placed, to: Placed, middles: Map<string, number>): string {
  let y = from.middle;
  let path = `M${(from.column + 1) * 100 - EDGE} ${y}`;
  for (let column = from.column + 1; column <= to.column; column++) {
    const x = column * 100;
    const next = column === to.column ? to.middle : (middles.get(laneKey(to.id, column)) ?? y);
    path += `C${x + EDGE * 0.6} ${y} ${x - EDGE * 0.6} ${next} ${x + EDGE} ${next}`;
    if (column < to.column) path += `H${x + 100 - EDGE}`;
    y = next;
  }
  return path;
}

const STATUS_WORDS: Record<WorkflowStatus, string> = {
  waiting: "Waiting",
  running: "Running",
  done: "Done",
  failed: "Failed",
  skipped: "Skipped",
};

const STATUS_COLOURS: Record<WorkflowStatus, string> = {
  waiting: "text-muted-foreground/60",
  running: "text-orange-600 dark:text-orange-400",
  done: "text-emerald-700 dark:text-emerald-400",
  failed: "text-red-700 dark:text-red-400",
  skipped: "text-muted-foreground/60",
};

function StatusIcon({ status }: { status: WorkflowStatus }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={cn("size-5 shrink-0 transition-colors duration-300", STATUS_COLOURS[status])}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {status === "running" ? (
        <g className="origin-center animate-spin motion-reduce:animate-none">
          <circle cx="10" cy="10" r="8" opacity="0.25" />
          <path d="M10 2a8 8 0 0 1 8 8" />
        </g>
      ) : (
        <circle
          cx="10"
          cy="10"
          r="8"
          strokeDasharray={status === "skipped" ? "2 3.6" : undefined}
        />
      )}
      {status === "done" && <path d="m6.5 10.3 2.4 2.4 4.6-5" />}
      {status === "failed" && <path d="m7.3 7.3 5.4 5.4M12.7 7.3l-5.4 5.4" />}
      {status === "skipped" && <path d="M7 10h6" />}
    </svg>
  );
}

function Connector({ from, to, path }: { from: Placed; to: Placed; path: string }) {
  const passed = from.status === "done" && to.status !== "waiting" && to.status !== "skipped";
  const flowing = from.status === "done" && to.status === "running";
  return (
    <g fill="none" strokeWidth="2" strokeLinecap="round">
      <path
        d={path}
        vectorEffect="non-scaling-stroke"
        className={cn(
          "transition-[stroke] duration-300",
          passed && !flowing ? "stroke-foreground/45" : "stroke-foreground/15",
          flowing && "motion-reduce:stroke-orange-600 dark:motion-reduce:stroke-orange-400",
        )}
      />
      {flowing && (
        <path
          d={path}
          vectorEffect="non-scaling-stroke"
          strokeDasharray="0.1 10"
          strokeWidth="4"
          className="stroke-orange-600 motion-reduce:hidden dark:stroke-orange-400"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="20.2"
            to="0"
            dur="0.9s"
            repeatCount="indefinite"
          />
        </path>
      )}
    </g>
  );
}

/** Steps that depend on each other, drawn from left to right. On a narrow page it is a list. */
export function Workflow({ steps, className, ...props }: WorkflowProps) {
  const { placed, middles, lanes, width } = place(steps);
  const inOrder = [...placed.values()].sort((a, b) => a.column - b.column || a.middle - b.middle);

  return (
    <div className={cn("@container w-full text-left text-foreground", className)} {...props}>
      <div className="@2xl:overflow-x-auto @2xl:py-1">
        <div
          className="relative @2xl:min-w-(--wide)"
          style={{ "--wide": `${width * 10}rem` } as React.CSSProperties}
        >
          <svg
            viewBox={`0 0 ${width * 100} ${lanes * 2}`}
            preserveAspectRatio="none"
            className="absolute inset-0 hidden size-full @2xl:block"
            aria-hidden
          >
            {inOrder.flatMap((step) =>
              (step.needs ?? []).flatMap((id) => {
                const from = placed.get(id);
                if (!from || from.column >= step.column) return [];
                return [
                  <Connector
                    key={`${id} ${step.id}`}
                    from={from}
                    to={step}
                    path={lineBetween(from, step, middles)}
                  />,
                ];
              }),
            )}
          </svg>
          <ol
            className="relative flex flex-col @2xl:grid @2xl:grid-cols-(--columns) @2xl:grid-rows-(--rows)"
            style={
              {
                "--columns": `repeat(${width}, minmax(0, 1fr))`,
                "--rows": `repeat(${lanes * 2}, 2.75rem)`,
              } as React.CSSProperties
            }
          >
            {inOrder.map((step) => (
              <Step
                key={step.id}
                step={step}
                after={step.needs?.map((id) => placed.get(id)?.title)}
              />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function Step({ step, after }: { step: Placed; after?: (string | undefined)[] }) {
  const { status = "waiting", title, detail, href } = step;
  const names = after?.filter(Boolean) ?? [];
  const Tag = href ? "a" : "div";
  return (
    <li
      className="group/step relative @max-2xl:not-last:pb-3 @2xl:flex @2xl:items-center @2xl:px-[9%] @2xl:py-1.5 @2xl:[grid-area:var(--place)]"
      style={
        {
          "--place": `${step.middle} / ${step.column + 1} / span 2 / span 1`,
        } as React.CSSProperties
      }
    >
      <span
        aria-hidden
        className="absolute bottom-0 left-[1.5625rem] h-3 w-0.5 bg-foreground/15 group-last/step:hidden @2xl:hidden"
      />
      <Tag
        href={href}
        className={cn(
          "ui-card flex w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-card-foreground transition-[border-color,opacity] duration-300 @2xl:px-3 @2xl:py-2.5",
          status === "running" && "border-orange-600/60 dark:border-orange-400/60",
          status === "failed" && "border-red-700/60 dark:border-red-400/60",
          href &&
            "hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <StatusIcon status={status} />
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-sm font-medium leading-5",
              status === "skipped" && "text-muted-foreground",
            )}
          >
            {title}
          </span>
          <span className="block truncate text-xs leading-4 text-muted-foreground">
            {detail ?? STATUS_WORDS[status]}
          </span>
        </span>
        <span className="sr-only">
          {detail && `${STATUS_WORDS[status]}.`}
          {names.length > 0 && ` Comes after ${names.join(" and ")}.`}
        </span>
      </Tag>
    </li>
  );
}
