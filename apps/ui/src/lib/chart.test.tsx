import { describe, expect, test } from "bun:test";
import { renderToString } from "react-dom/server";
import { CHART_VARIANTS, Chart, type ChartProps } from "../components/ui/chart";
import { CHART_CHOICES, chartCode } from "./chart-choices";
import { COMPONENT_DOCS } from "./component-docs";

const draw = (props: Record<string, unknown>) =>
  renderToString(
    <Chart
      {...({
        type: "bar",
        label: "Orders",
        x: "day",
        series: ["orders"],
        data: [
          { day: "Mon", orders: 12 },
          { day: "Tue", orders: 20 },
        ],
        ...props,
      } as ChartProps)}
    />,
  );

describe("chart", () => {
  test("the number of variants on the site is right", () => {
    const count = Object.values(CHART_VARIANTS).flat().length;
    expect(COMPONENT_DOCS.chart?.description).toContain(`in ${count} variants`);
  });

  const all = Object.entries(CHART_VARIANTS).flatMap(([type, variants]) =>
    variants.map((variant) => ({ type, variant })),
  );

  test("every type and variant is drawn on the server", () => {
    for (const { type, variant } of all) {
      const x = type === "scatter" ? { x: "at", data: [{ at: 1, orders: 3 }] } : {};
      const html = draw({ type, variant, ...x });
      expect({ type, variant, broken: /NaN|Infinity|undefined/.test(html) }).toEqual({
        type,
        variant,
        broken: false,
      });
      expect(html).toContain('aria-label="Orders"');
    }
  });

  test("odd data doesn't break it", () => {
    for (const { type, variant } of all) {
      for (const orders of [[], [0], [0, 0], [null, 4], [-3, -8], [0.2, 0.7], [5]]) {
        const data = orders.map((value, at) => ({ day: `Day ${at}`, at, orders: value }));
        const html = draw({ type, variant, data, x: type === "scatter" ? "at" : "day" });
        expect({ type, variant, orders, broken: /NaN|Infinity/.test(html) }).toEqual({
          type,
          variant,
          orders,
          broken: false,
        });
      }
    }
  });

  test("writes dates and numbers for people", () => {
    const html = draw({
      type: "line",
      data: [
        { day: "2026-04-01", orders: 1000 },
        { day: "2026-04-02", orders: 2000 },
      ],
      format: { style: "currency", currency: "EUR" },
    });
    expect(html).toContain("Apr 1");
    expect(html).toContain("€2,000");
  });

  test("a long pie puts the smallest parts together", () => {
    const data = Array.from({ length: 12 }, (_, at) => ({ day: `Part ${at}`, orders: at + 1 }));
    const html = draw({ type: "pie", data });
    expect(html).toContain("Other");
    expect(html).toContain("Part 11");
    expect(html).not.toContain("Part 0");
  });

  test("the charts page has every type and variant, and its code parses", () => {
    const parser = new Bun.Transpiler({ loader: "tsx" });
    expect(Object.fromEntries(CHART_CHOICES.map((c) => [c.type, Object.keys(c.variants)]))).toEqual(
      CHART_VARIANTS as unknown as Record<string, string[]>,
    );
    for (const choice of CHART_CHOICES) {
      for (const variant of Object.keys(choice.variants)) {
        expect(() => parser.transformSync(chartCode(choice, variant))).not.toThrow();
      }
    }
  });
});
