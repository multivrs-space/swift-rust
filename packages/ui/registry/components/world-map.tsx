import * as React from "react";
import { LAND } from "@/components/ui/world-map-dots";
import { cn } from "@/lib/utils";

export interface MapPlace {
  /** Its name, shown beside the marker. */
  name: string;
  /** Latitude and longitude, such as `[6.52, 3.38]`. */
  at: [latitude: number, longitude: number];
  /** A short second line. */
  detail?: string;
  /** Which side of the marker the name goes on. */
  side?: "left" | "right" | "top" | "bottom";
}

export interface WorldMapProps extends React.HTMLAttributes<HTMLElement> {
  /** What the map shows, for screen readers. */
  label: string;
  /** The places to mark. */
  places: MapPlace[];
  /** Pairs of place names to join with a line. */
  links?: [from: string, to: string][];
  /** Shows where it is day and night at this moment. */
  daylightAt?: Date | number | string;
}

const WIDTH = 150;
const HEIGHT = 66.22;
const NORTH = 76;
const RADIANS = Math.PI / 180;

const stretch = (latitude: number) =>
  1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * latitude * RADIANS));

function project([latitude, longitude]: [number, number]): [number, number] {
  const y = (stretch(NORTH) - stretch(latitude)) * (WIDTH / (2 * Math.PI));
  return [((longitude + 180) / 360) * WIDTH, y];
}

const round = (value: number) => Math.round(value * 100) / 100;

/** The part of the map where the sun is up. */
function dayArea(moment: Date): string {
  const newYear = Date.UTC(moment.getUTCFullYear(), 0, 1);
  const day = (moment.getTime() - newYear) / 86_400_000;
  const turn = (2 * Math.PI * (day - 81)) / 365;
  const minutes = 9.87 * Math.sin(2 * turn) - 7.53 * Math.cos(turn) - 1.5 * Math.sin(turn);
  const tilt = -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365.24);
  const steep = Math.tan((Math.abs(tilt) < 0.1 ? 0.1 : tilt) * RADIANS);
  const noon = -15 * ((day % 1) * 24 - 12 + minutes / 60);

  const edge: string[] = [];
  for (let longitude = -180; longitude <= 180; longitude += 4) {
    const latitude = Math.atan(-Math.cos((longitude - noon) * RADIANS) / steep) / RADIANS;
    const [x, y] = project([latitude, longitude]);
    edge.push(`${round(x)} ${round(y)}`);
  }
  const far = steep > 0 ? -200 : 200;
  return `M0 ${far}L${edge.join("L")}L${WIDTH} ${far}Z`;
}

/** The shorter way round. A line over the edge of the map is drawn on both sides. */
function arcs(from: [number, number], to: [number, number]): string[] {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const over = Math.abs(x2 - x1) > WIDTH / 2 ? (x2 > x1 ? -WIDTH : WIDTH) : 0;
  const end = x2 + over;
  const rise = Math.hypot(end - x1, y2 - y1) * 0.28;
  const top = Math.max(-Math.min(y1, y2) * 0.4, (y1 + y2) / 2 - rise);
  const draw = (shift: number) =>
    `M${round(x1 + shift)} ${round(y1)}Q${round((x1 + end) / 2 + shift)} ${round(top)} ${round(end + shift)} ${round(y2)}`;
  return over ? [draw(0), draw(-over)] : [draw(0)];
}

const SIDES = {
  right: "left-full top-1/2 ml-1.5 -translate-y-1/2",
  left: "right-full top-1/2 mr-1.5 -translate-y-1/2 text-right",
  top: "bottom-full left-1/2 mb-1 -translate-x-1/2 text-center",
  bottom: "left-1/2 top-full mt-1 -translate-x-1/2 text-center",
};

/** A world of dots, with places and lines between them. */
export function WorldMap({
  label,
  places,
  links = [],
  daylightAt,
  className,
  ...props
}: WorldMapProps) {
  const id = React.useId();
  const points = new Map(places.map((place) => [place.name, project(place.at)]));
  const lines = links.flatMap(([from, to], at) => {
    const start = points.get(from);
    const end = points.get(to);
    if (!start || !end) return [];
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    return arcs(start, end).map((path) => ({
      key: `${from} ${to} ${path}`,
      path,
      seconds: round(1.6 + length / 45),
      wait: round((at % 5) * 0.45),
    }));
  });
  const land = { d: LAND, strokeDasharray: "0 1", strokeLinecap: "round", fill: "none" } as const;

  return (
    <figure
      aria-label={label}
      className={cn("@container w-full text-left text-foreground", className)}
      {...props}
    >
      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block h-auto w-full overflow-hidden"
          aria-hidden
        >
          {daylightAt === undefined ? (
            <path {...land} strokeWidth="0.56" className="stroke-current opacity-35" />
          ) : (
            <>
              <clipPath id={id}>
                <path d={dayArea(new Date(daylightAt))} />
              </clipPath>
              <path {...land} strokeWidth="0.42" className="stroke-current opacity-25" />
              <path
                {...land}
                strokeWidth="0.66"
                clipPath={`url(#${id})`}
                className="stroke-current opacity-60"
              />
            </>
          )}
          {lines.map(({ key, path, seconds, wait }) => (
            <g key={key} className="text-orange-600 dark:text-orange-400">
              <path
                d={path}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
                className="opacity-60"
              />
              <circle r="0.7" fill="currentColor" className="motion-reduce:hidden">
                <animateMotion
                  path={path}
                  dur={`${seconds}s`}
                  begin={`${wait}s`}
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          ))}
        </svg>

        <ul className="absolute inset-0 @max-xl:hidden">
          {places.map(({ name, detail, side = "right" }) => (
            <Marker key={name} point={points.get(name)}>
              <span
                className={cn(
                  "absolute whitespace-nowrap rounded-md bg-background/85 px-1.5 py-0.5 text-xs leading-4 text-foreground",
                  SIDES[side],
                )}
              >
                <span className="block font-medium">{name}</span>
                {detail && <span className="block text-muted-foreground">{detail}</span>}
              </span>
            </Marker>
          ))}
        </ul>
        <div aria-hidden className="absolute inset-0 @xl:hidden">
          {places.map(({ name }) => (
            <Marker key={name} as="span" point={points.get(name)} />
          ))}
        </div>
      </div>

      <ul className="mt-4 grid gap-x-6 gap-y-2 text-sm @sm:grid-cols-2 @xl:hidden">
        {places.map(({ name, detail }) => (
          <li key={name} className="flex justify-between gap-3">
            <span className="font-medium">{name}</span>
            {detail && <span className="text-muted-foreground">{detail}</span>}
          </li>
        ))}
      </ul>
      {links.length > 0 && (
        <p className="sr-only">{links.map(([from, to]) => `${from} to ${to}`).join(", ")}</p>
      )}
    </figure>
  );
}

function Marker({
  as: Tag = "li",
  point,
  children,
}: {
  as?: "li" | "span";
  point?: [number, number];
  children?: React.ReactNode;
}) {
  if (!point) return null;
  return (
    <Tag
      className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-orange-600 dark:bg-orange-400"
      style={{
        left: `${round((point[0] / WIDTH) * 100)}%`,
        top: `${round((point[1] / HEIGHT) * 100)}%`,
      }}
    >
      {children}
    </Tag>
  );
}
