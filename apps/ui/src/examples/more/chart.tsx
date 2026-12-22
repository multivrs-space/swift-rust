import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";

const SOURCES = [
  { month: "2026-01", search: 420, social: 180, email: 90 },
  { month: "2026-02", search: 460, social: 260, email: 110 },
  { month: "2026-03", search: 510, social: 220, email: 160 },
  { month: "2026-04", search: 590, social: 310, email: 150 },
  { month: "2026-05", search: 640, social: 380, email: 210 },
  { month: "2026-06", search: 720, social: 350, email: 260 },
];

const HOURS = ["8am", "9am", "10am", "11am", "12pm", "1pm", "2pm", "3pm", "4pm", "5pm"];

const VISITS = [
  { day: "Mon", counts: [4, 9, 14, 18, 31, 28, 15, 12, 17, 22] },
  { day: "Tue", counts: [5, 11, 13, 20, 34, 30, 16, 14, 19, 25] },
  { day: "Wed", counts: [3, 8, 12, 17, 29, 26, 13, 11, 16, 21] },
  { day: "Thu", counts: [6, 12, 16, 22, 36, 33, 18, 15, 22, 29] },
  { day: "Fri", counts: [7, 14, 19, 27, 42, 38, 24, 21, 30, 40] },
].map(({ day, counts }) => ({
  day,
  ...Object.fromEntries(HOURS.map((hour, at) => [hour, counts[at]])),
}));

/** Stacked areas: `variant="stacked"` puts one area on top of the other, so the top edge is the total. The tip adds them up for you. */
export function Stacked() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Where visitors come from</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="area"
          variant="stacked"
          label="Visitors by source"
          data={SOURCES}
          x="month"
          series={["search", "social", "email"]}
        />
      </CardContent>
    </Card>
  );
}

/** Share of the total: `variant="percent"` makes every column fill the height. Use it when the mix matters more than the amount. */
export function Percent() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Share of visitors</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="bar"
          variant="percent"
          label="Share of visitors by source"
          data={SOURCES}
          x="month"
          series={["search", "social", "email"]}
        />
      </CardContent>
    </Card>
  );
}

/** A line with a target: `goal` draws a dashed line with its name. `format` takes the same options as `Intl.NumberFormat`, so money looks like money. */
export function WithGoal() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Income</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="line"
          variant="dots"
          label="Income each month"
          data={[
            { month: "2026-01", income: 8200 },
            { month: "2026-02", income: 9100 },
            { month: "2026-03", income: 8700 },
            { month: "2026-04", income: 10400 },
            { month: "2026-05", income: 11900 },
            { month: "2026-06", income: 12600 },
          ]}
          x="month"
          series={["income"]}
          format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
          goal={{ value: 11000, label: "Goal" }}
        />
      </CardContent>
    </Card>
  );
}

/** Steps: `variant="step"` is for a value that stays the same until it changes, such as a price or a number of seats. */
export function Step() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Seats on your plan</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="line"
          variant="step"
          label="Paid and used seats"
          data={[
            { month: "2026-01", paid: 10, used: 6 },
            { month: "2026-02", paid: 10, used: 9 },
            { month: "2026-03", paid: 20, used: 13 },
            { month: "2026-04", paid: 20, used: 17 },
            { month: "2026-05", paid: 20, used: 19 },
            { month: "2026-06", paid: 40, used: 24 },
          ]}
          x="month"
          series={["paid", "used"]}
        />
      </CardContent>
    </Card>
  );
}

/** Side by side: Bars compare amounts better than lines when the groups have no order in time. Two or three series is enough. */
export function Grouped() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Sales by shop</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="bar"
          label="Sales by shop, this year and last year"
          data={[
            { shop: "Lagos", last: 320, now: 410 },
            { shop: "Porto", last: 280, now: 260 },
            { shop: "Leeds", last: 190, now: 240 },
            { shop: "Oslo", last: 150, now: 210 },
          ]}
          x="shop"
          series={[
            { key: "last", label: "Last year" },
            { key: "now", label: "This year" },
          ]}
        />
      </CardContent>
    </Card>
  );
}

/** Above and below zero: Give a bar chart negative numbers and those bars hang down from the zero line. */
export function BelowZero() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Followers won and lost</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="bar"
          label="Change in followers each week"
          data={[
            { week: "Week 1", change: 42 },
            { week: "Week 2", change: 18 },
            { week: "Week 3", change: -24 },
            { week: "Week 4", change: -9 },
            { week: "Week 5", change: 31 },
            { week: "Week 6", change: 56 },
            { week: "Week 7", change: -12 },
            { week: "Week 8", change: 38 },
          ]}
          x="week"
          series={["change"]}
          format={{ signDisplay: "exceptZero" }}
        />
      </CardContent>
    </Card>
  );
}

/** Long names: `variant="horizontal"` leaves room for names, and writes each value at the end of its bar. Sort the rows, so the order says something too. */
export function Horizontal() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Most read pages</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="bar"
          variant="horizontal"
          label="Views of each page"
          data={[
            { page: "Getting started", views: 4820 },
            { page: "Pricing", views: 3910 },
            { page: "Deploy your app", views: 2760 },
            { page: "Forms and actions", views: 1840 },
            { page: "Changelog", views: 920 },
          ]}
          x="page"
          series={["views"]}
        />
      </CardContent>
    </Card>
  );
}

/** Parts of a whole: A donut shows the total in the middle. Click a name to take that part out, and the rest are counted again. */
export function Donut() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Where the budget goes</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="pie"
          label="Budget by team"
          data={[
            { team: "Product", spent: 48000 },
            { team: "Marketing", spent: 27000 },
            { team: "Support", spent: 16000 },
            { team: "Office", spent: 9000 },
          ]}
          x="team"
          series={["spent"]}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          height={220}
        />
      </CardContent>
    </Card>
  );
}

/** Half a donut: `variant="half"` takes less height. It suits two or three parts. */
export function Half() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Votes</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="pie"
          variant="half"
          label="Votes on the new logo"
          data={[
            { answer: "Like it", votes: 214 },
            { answer: "Not sure", votes: 63 },
            { answer: "Prefer the old one", votes: 88 },
          ]}
          x="answer"
          series={["votes"]}
          height={160}
        />
      </CardContent>
    </Card>
  );
}

/** Several qualities at once: A radar chart compares two things on many scores. All scores need the same scale. */
export function Radar() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Two headphones, compared</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="radar"
          label="Scores out of ten"
          data={[
            { quality: "Sound", studio: 9, travel: 7 },
            { quality: "Comfort", studio: 8, travel: 6 },
            { quality: "Battery", studio: 5, travel: 9 },
            { quality: "Quiet", studio: 6, travel: 9 },
            { quality: "Weight", studio: 4, travel: 8 },
            { quality: "Price", studio: 5, travel: 7 },
          ]}
          x="quality"
          series={["studio", "travel"]}
          height={320}
        />
      </CardContent>
    </Card>
  );
}

/** Progress of a few things: Each ring fills up to `max`, which is 100 if you leave it out. */
export function Rings() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Today</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="radial"
          label="How much of each goal is done"
          data={[
            { goal: "Move", done: 0.82 },
            { goal: "Exercise", done: 0.64 },
            { goal: "Stand", done: 0.45 },
          ]}
          x="goal"
          series={["done"]}
          max={1}
          format={{ style: "percent" }}
          height={200}
        />
      </CardContent>
    </Card>
  );
}

/** One number out of a limit: `variant="gauge"` shows the first row only, in large type. */
export function Gauge() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Storage</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="radial"
          variant="gauge"
          label="Storage"
          data={[{ name: "GB used", used: 73 }]}
          x="name"
          series={["used"]}
          height={220}
        />
      </CardContent>
    </Card>
  );
}

/** How two numbers relate: In a scatter chart `x` is a number too. `variant="bubble"` adds a third, from the field you name in `size`. */
export function Bubbles() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Flats for rent</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="scatter"
          variant="bubble"
          label="Rent by distance from the centre"
          data={[
            { street: "Mill Lane", distance: 0.8, rent: 1650, rooms: 2 },
            { street: "Quay Street", distance: 1.2, rent: 1980, rooms: 3 },
            { street: "Park Road", distance: 2.1, rent: 1240, rooms: 1 },
            { street: "Hill View", distance: 2.9, rent: 1420, rooms: 3 },
            { street: "Station Road", distance: 3.6, rent: 980, rooms: 1 },
            { street: "Orchard Close", distance: 4.4, rent: 1310, rooms: 4 },
            { street: "Bridge End", distance: 5.2, rent: 860, rooms: 2 },
            { street: "North Field", distance: 6.3, rent: 1050, rooms: 4 },
          ]}
          x="distance"
          series={["rent"]}
          size="rooms"
          name="street"
          xLabel="Kilometres from the centre"
          yLabel="Rent each month"
          format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
        />
      </CardContent>
    </Card>
  );
}

/** A busy week: A heatmap finds the pattern in a table of numbers. Each row is a line, each series is a column, and a stronger colour means more. */
export function Heatmap() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>When people come in</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart type="heatmap" label="Customers" data={VISITS} x="day" series={HOURS} />
      </CardContent>
    </Card>
  );
}

/** Dots instead of squares: `variant="dots"` shows the same table by size, which also works in black and white. */
export function Dots() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>When people come in</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="heatmap"
          variant="dots"
          label="Customers"
          data={VISITS}
          x="day"
          series={HOURS}
        />
      </CardContent>
    </Card>
  );
}

/** Beside a number: Turn `axes` off for a small chart with nothing around it. You can still point at it to read a value. */
export function Small() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardDescription>Orders this week</CardDescription>
        <CardTitle className="text-3xl">1,284</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="area"
          axes={false}
          height={64}
          label="Orders this week"
          data={[
            { day: "Mon", orders: 132 },
            { day: "Tue", orders: 168 },
            { day: "Wed", orders: 151 },
            { day: "Thu", orders: 190 },
            { day: "Fri", orders: 224 },
            { day: "Sat", orders: 208 },
            { day: "Sun", orders: 211 },
          ]}
          x="day"
          series={["orders"]}
        />
      </CardContent>
    </Card>
  );
}

/** Your own colours and names: Write a series as an object to change its name or colour. To change the colours of every chart, set `--chart-1` to `--chart-8` in your CSS. */
export function OwnColours() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Rain and sun</CardTitle>
      </CardHeader>
      <CardContent>
        <Chart
          type="bar"
          variant="stacked"
          label="Days of rain and sun each season"
          data={[
            { season: "Spring", rain: 41, sun: 51 },
            { season: "Summer", rain: 22, sun: 70 },
            { season: "Autumn", rain: 48, sun: 43 },
            { season: "Winter", rain: 57, sun: 33 },
          ]}
          x="season"
          series={[
            { key: "sun", label: "Sunny days", color: "#e0a100" },
            { key: "rain", label: "Rainy days", color: "#2f6fdb" },
          ]}
        />
      </CardContent>
    </Card>
  );
}
