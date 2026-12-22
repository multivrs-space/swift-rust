import type { ChartProps, ChartType } from "@/components/ui/chart";

type Shown = Omit<ChartProps, "type" | "variant">;

export interface ChartChoice {
  type: ChartType;
  /** What someone wants to show. */
  want: string;
  name: string;
  title: string;
  advice: string;
  props: Shown;
  /** What each variant is for. */
  variants: Record<string, string>;
  /** Props that only suit some variants. */
  only?: Record<string, Partial<Shown>>;
}

const MONTHS = [
  { month: "2026-01", web: 186, app: 80, shop: 60 },
  { month: "2026-02", web: 305, app: 200, shop: 90 },
  { month: "2026-03", web: 237, app: 120, shop: 140 },
  { month: "2026-04", web: 173, app: 190, shop: 120 },
  { month: "2026-05", web: 309, app: 230, shop: 160 },
  { month: "2026-06", web: 344, app: 280, shop: 210 },
];

const TIMES = ["8am", "10am", "12pm", "2pm", "4pm", "6pm", "8pm"];

const BUSY = [
  { day: "Mon", counts: [8, 14, 32, 18, 21, 38, 12] },
  { day: "Tue", counts: [9, 16, 35, 17, 24, 41, 15] },
  { day: "Wed", counts: [7, 13, 30, 15, 19, 36, 14] },
  { day: "Thu", counts: [10, 18, 37, 20, 26, 45, 22] },
  { day: "Fri", counts: [12, 22, 44, 27, 33, 52, 40] },
].map(({ day, counts }) => ({
  day,
  ...Object.fromEntries(TIMES.map((time, at) => [time, counts[at]])),
}));

export const CHART_CHOICES: ChartChoice[] = [
  {
    type: "area",
    want: "How an amount changes",
    name: "Area",
    title: "Orders",
    advice: "The filled shape makes size easy to see. Use it for amounts that build up over time.",
    props: { label: "Orders", data: MONTHS, x: "month", series: ["web", "app"] },
    variants: {
      smooth: "A soft curve that never goes past a real value.",
      linear: "Straight lines, when each point should stand out.",
      step: "The value holds until the next change.",
      stacked: "Areas on top of each other, so the edge is the total.",
      percent: "The share of each part, always out of 100%.",
    },
  },
  {
    type: "line",
    want: "Whether a trend goes up or down",
    name: "Line",
    title: "Income",
    advice: "Lines cross without hiding each other, so you can compare several trends.",
    props: {
      label: "Income",
      data: MONTHS,
      x: "month",
      series: ["web", "app"],
      goal: { value: 300, label: "Goal" },
    },
    variants: {
      smooth: "Best for a long, busy series.",
      linear: "Plain lines from point to point.",
      step: "For prices, plans and anything that changes in jumps.",
      dots: "Marks every reading, when there are only a few.",
    },
  },
  {
    type: "bar",
    want: "Which one is bigger",
    name: "Bar",
    title: "Sales by shop",
    advice: "People judge lengths well, so bars are the safest way to compare amounts.",
    props: {
      label: "Sales by shop",
      data: [
        { shop: "Lagos", web: 320, app: 210 },
        { shop: "Porto", web: 280, app: 160 },
        { shop: "Leeds", web: 190, app: 240 },
        { shop: "Oslo", web: 150, app: 110 },
      ],
      x: "shop",
      series: ["web", "app"],
    },
    variants: {
      grouped: "Bars side by side.",
      stacked: "One bar for each group, split into parts.",
      percent: "Compares the mix, not the amount.",
      horizontal: "Room for long names, with every value written out.",
    },
  },
  {
    type: "pie",
    want: "Parts of a whole",
    name: "Pie",
    title: "Budget",
    advice: "Good for up to six parts. For a longer list, or parts of a similar size, use bars.",
    props: {
      label: "Budget by team",
      data: [
        { team: "Product", spent: 48 },
        { team: "Marketing", spent: 27 },
        { team: "Support", spent: 16 },
        { team: "Office", spent: 9 },
      ],
      x: "team",
      series: ["spent"],
      height: 240,
    },
    variants: {
      donut: "The total sits in the middle.",
      pie: "The classic. The eye goes straight to the biggest slice.",
      half: "Takes less height.",
    },
  },
  {
    type: "radial",
    want: "How close you are to a limit",
    name: "Radial",
    title: "Today",
    advice: "Shows progress towards a limit. Set the limit with `max`.",
    props: {
      label: "Progress today",
      data: [
        { goal: "Move", done: 82 },
        { goal: "Exercise", done: 64 },
        { goal: "Stand", done: 45 },
      ],
      x: "goal",
      series: ["done"],
      height: 240,
    },
    variants: {
      rings: "Up to six goals, one inside the other.",
      gauge: "One number, in large type.",
    },
  },
  {
    type: "radar",
    want: "Strengths and weaknesses",
    name: "Radar",
    title: "Two headphones",
    advice: "Compares two things on five to eight scores. Every score needs the same scale.",
    props: {
      label: "Scores out of ten",
      data: [
        { quality: "Sound", studio: 9, travel: 7 },
        { quality: "Comfort", studio: 8, travel: 6 },
        { quality: "Battery", studio: 5, travel: 9 },
        { quality: "Quiet", studio: 6, travel: 9 },
        { quality: "Weight", studio: 4, travel: 8 },
        { quality: "Price", studio: 5, travel: 7 },
      ],
      x: "quality",
      series: ["studio", "travel"],
      height: 340,
    },
    variants: {
      filled: "See-through shapes, best for two.",
      line: "Outlines only, when shapes overlap a lot.",
    },
  },
  {
    type: "scatter",
    want: "How two numbers relate",
    name: "Scatter",
    title: "Flats for rent",
    advice: "Each dot is one thing. Look for a slope, a group, or a dot far from the rest.",
    props: {
      label: "Rent by distance",
      data: [
        { street: "Mill Lane", distance: 0.8, rent: 1650, rooms: 2 },
        { street: "Quay Street", distance: 1.2, rent: 1980, rooms: 3 },
        { street: "Park Road", distance: 2.1, rent: 1240, rooms: 1 },
        { street: "Hill View", distance: 2.9, rent: 1420, rooms: 3 },
        { street: "Station Road", distance: 3.6, rent: 980, rooms: 1 },
        { street: "Orchard Close", distance: 4.4, rent: 1310, rooms: 4 },
        { street: "Bridge End", distance: 5.2, rent: 860, rooms: 2 },
        { street: "North Field", distance: 6.3, rent: 1050, rooms: 4 },
      ],
      x: "distance",
      series: ["rent"],
      name: "street",
      xLabel: "Kilometres from the centre",
      yLabel: "Rent in euros",
    },
    variants: {
      points: "Every dot is the same size.",
      bubble: "The size of each dot is a third number.",
    },
    only: { bubble: { size: "rooms" } },
  },
  {
    type: "heatmap",
    want: "When something happens",
    name: "Heatmap",
    title: "Customers in the shop",
    advice: "Turns a table of numbers into a pattern, such as the busy hours of a week.",
    props: { label: "Customers", data: BUSY, x: "day", series: TIMES },
    variants: {
      grid: "A stronger colour means more.",
      dots: "A bigger dot means more. It also works in black and white.",
    },
  },
];

const word = /^[A-Za-z_$][\w$]*$/;

function literal(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(literal).join(", ")}]`;
  if (value && typeof value === "object") {
    const fields = Object.entries(value).map(
      ([key, field]) => `${word.test(key) ? key : JSON.stringify(key)}: ${literal(field)}`,
    );
    return `{ ${fields.join(", ")} }`;
  }
  return JSON.stringify(value);
}

/** The code that draws a choice. */
export function chartCode(choice: ChartChoice, variant: string): string {
  const { data, ...rest } = { ...choice.props, ...choice.only?.[variant] };
  const props = Object.entries({
    type: choice.type,
    ...(variant === Object.keys(choice.variants)[0] ? {} : { variant }),
    ...rest,
  }).map(([name, value]) =>
    typeof value === "string" ? `${name}=${JSON.stringify(value)}` : `${name}={${literal(value)}}`,
  );
  const [first = "", ...others] = props;
  return `import { Chart } from "@/components/ui/chart";

const DATA = [
${data.map((row) => `  ${literal(row)},`).join("\n")}
];

export function ${choice.name}Chart() {
  return (
    <Chart
      ${[first, ...others, "data={DATA}"].join("\n      ")}
    />
  );
}
`;
}
