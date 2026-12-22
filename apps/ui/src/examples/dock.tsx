import { Button } from "@/components/ui/button";
import { Dock, DockItem } from "@/components/ui/dock";
import { Input } from "@/components/ui/input";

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

const TIMES = ["Rye, 14 h", "Spelt, 9 h", "Focaccia, 6 h"];

export default function Example() {
  return (
    <div className="flex h-96 w-full items-end">
      <Dock label="Bakery">
        <DockItem
          label="Home"
          href="#example"
          current
          icon={icon("M4 11l8-7 8 7v9h-5v-6H9v6H4z")}
        />
        <DockItem label="In the oven" icon={icon("M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z")}>
          <ul className="divide-y divide-border text-sm">
            {TIMES.map((time) => (
              <li key={time} className="py-2.5">
                {time}
              </li>
            ))}
          </ul>
        </DockItem>
        <DockItem label="Leave a note" icon={icon("M4 5h16v11H9l-5 4z")}>
          <Input aria-label="Your note" placeholder="Two loaves for Friday, please" />
          <Button data-dock-close="" className="mt-3 w-full">
            Save note
          </Button>
        </DockItem>
        <DockItem label="Opening hours" icon={icon("M5 6h14v14H5zM5 10h14M9 3v4M15 3v4")}>
          <p className="text-sm text-muted-foreground">Tuesday to Saturday, 7:00 to 15:00.</p>
        </DockItem>
      </Dock>
    </div>
  );
}
