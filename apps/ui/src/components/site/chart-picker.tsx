"use client";
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Chart, type ChartProps, type ChartType } from "@/components/ui/chart";
import { CHART_CHOICES, chartCode } from "@/lib/chart-choices";
import { ExampleCode } from "./example-code";
import { Stage } from "./stage";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-accent";

const GLYPHS: Record<ChartType, string> = {
  area: "M3 19V13l5-5 4 4 5-7 4 4v10z",
  line: "M3 16l5-6 4 4 9-9",
  bar: "M5 20v-7M12 20V5M19 20v-11",
  pie: "M12 3a9 9 0 1 0 9 9h-9zM15.5 3.7a9 9 0 0 1 4.8 4.8h-4.8z",
  radial: "M4.5 17a9 9 0 1 1 15 0M12 13l4-4",
  radar: "M12 3l8.5 6.2-3.2 10H6.7L3.5 9.2zM12 8l4 3-1.5 5h-5L8 11z",
  scatter: "M6 16v.01M9 9v.01M13 14v.01M16 6v.01M19 11v.01",
  heatmap: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
};

/** Starts from what someone wants to show, and ends with the code for it. */
export function ChartPicker() {
  const [type, setType] = React.useState<ChartType>("area");
  const [picked, setPicked] = React.useState<Partial<Record<ChartType, string>>>({});
  const choice = CHART_CHOICES.find((item) => item.type === type);
  if (!choice) return null;

  const variants = Object.keys(choice.variants);
  const variant = picked[type] ?? variants[0] ?? "";
  const props = {
    ...choice.props,
    ...choice.only?.[variant],
    type,
    variant,
    ...(variant === "gauge" ? { data: [{ goal: "Done today", done: 64 }] } : {}),
  } as ChartProps;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings form styling this list does not want */}
      <div
        role="group"
        aria-label="What do you want to show?"
        className="docs-sidebar-scroll flex gap-1 rounded-3xl bg-surface p-2 max-lg:overflow-x-auto lg:sticky lg:top-36 lg:grid"
      >
        {CHART_CHOICES.map((item) => (
          <button
            key={item.type}
            type="button"
            aria-pressed={item.type === type}
            onClick={() => setType(item.type)}
            className={`group flex shrink-0 items-center gap-3 rounded-2xl p-2 pr-3 text-left text-fg-muted transition-colors hover:text-fg aria-pressed:bg-bg aria-pressed:text-fg ${FOCUS}`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 group-aria-pressed:bg-accent group-aria-pressed:text-bg">
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={item.type === "scatter" ? 3 : 1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={GLYPHS[item.type]} />
              </svg>
            </span>
            <span className="grid max-lg:whitespace-nowrap">
              <span className="text-sm font-medium leading-snug">{item.want}</span>
              <span className="text-xs text-fg-subtle">{item.name}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
        <Stage className="flex min-h-[32rem] items-center justify-center rounded-3xl p-4 sm:p-10">
          <Card className="w-full max-w-2xl">
            <CardHeader>
              <CardTitle>{choice.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <Chart key={type} {...props} />
            </CardContent>
          </Card>
        </Stage>

        <div className="rounded-3xl bg-surface p-4 sm:p-5">
          {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings form styling this row does not want */}
          <div role="group" aria-label="Variant" className="flex flex-wrap gap-1">
            {variants.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === variant}
                onClick={() => setPicked({ ...picked, [type]: name })}
                className={`h-9 rounded-xl px-3 font-mono text-sm text-fg-muted transition-colors hover:text-fg aria-pressed:bg-surface-2 aria-pressed:text-fg ${FOCUS}`}
              >
                {name}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-3 px-3 leading-relaxed">
            {choice.variants[variant]}{" "}
            <span className="text-fg-muted">{choice.advice.replaceAll("`", "")}</span>
          </p>
        </div>

        <ExampleCode
          code={chartCode(
            variant === "gauge"
              ? { ...choice, props: { ...choice.props, data: props.data } }
              : choice,
            variant,
          )}
        />
      </div>
    </div>
  );
}
