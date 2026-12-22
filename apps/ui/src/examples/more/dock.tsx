import { Dock, DockItem } from "@/components/ui/dock";

const COLORS = {
  Red: "#dc2626",
  Orange: "#ea580c",
  Yellow: "#ca8a04",
  Green: "#16a34a",
  Teal: "#0891b2",
  Blue: "#2563eb",
  Purple: "#7c3aed",
  Pink: "#db2777",
};

const icon = (path: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={path} />
  </svg>
);

/** Narrow panels: `panelWidth` sets how wide a panel gets. Here a choice closes it, because each color has `data-dock-close`. */
export function NarrowPanels() {
  return (
    <div className="flex h-72 w-full items-end">
      <Dock label="Drawing tools" panelWidth={232}>
        <DockItem label="Color" icon={icon("M12 3c4 5 6 7.5 6 11a6 6 0 01-12 0c0-3.5 2-6 6-11z")}>
          <div className="grid grid-cols-4 gap-2">
            {Object.entries(COLORS).map(([name, color]) => (
              <button
                key={name}
                type="button"
                data-dock-close=""
                aria-label={name}
                className="aspect-square cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                style={{ background: color }}
              />
            ))}
          </div>
        </DockItem>
        <DockItem label="Line width" icon={icon("M4 7h16M4 12h16M4 17h16")}>
          <input
            type="range"
            min={1}
            max={20}
            defaultValue={4}
            aria-label="Line width"
            className="w-full"
          />
        </DockItem>
      </Dock>
    </div>
  );
}
