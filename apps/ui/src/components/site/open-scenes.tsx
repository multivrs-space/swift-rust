import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const PANEL = "ui-pop border border-border bg-popover text-popover-foreground text-sm shadow-lg";

function Menu({ items, current }: { items: string[]; current: number }) {
  return (
    <div className={`${PANEL} grid w-48 rounded-lg p-1`}>
      {items.map((item, index) => (
        <span
          key={item}
          className={`ui-row rounded-md px-2.5 py-1.5 ${index === current ? "ui-on bg-muted" : ""}`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function Window({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className={`${PANEL} grid w-80 gap-2 rounded-xl p-5`}>
      <span className="text-base font-semibold">{title}</span>
      <span className="text-muted-foreground">{text}</span>
      <span className="mt-2 flex justify-end gap-3">{children}</span>
    </div>
  );
}

/** What each overlay looks like open, since its example starts closed. */
export const OPEN_SCENES: Record<string, ReactNode> = {
  "alert-dialog": (
    <Window title="Delete this project?" text="Its 14 deployments go with it.">
      <Button variant="outline">Keep it</Button>
      <Button variant="destructive">Delete</Button>
    </Window>
  ),
  "context-menu": <Menu items={["Open", "Rename", "Copy link", "Move to bin"]} current={2} />,
  dialog: (
    <Window title="Rename project" text="People with the old link are sent to the new one.">
      <Button variant="outline">Cancel</Button>
      <Button>Rename</Button>
    </Window>
  ),
  drawer: (
    <div className={`${PANEL} ui-shape mt-24 grid w-full gap-3 self-end rounded-t-2xl p-5 pb-14`}>
      <span className="mx-auto h-1 w-10 rounded-full bg-current opacity-30" />
      <span className="text-base font-semibold">Filter orders</span>
      <span className="flex gap-3">
        <Button size="sm">Paid</Button>
        <Button size="sm" variant="outline">
          Refunded
        </Button>
      </span>
    </div>
  ),
  "dropdown-menu": <Menu items={["Profile", "Billing", "Invite people", "Sign out"]} current={1} />,
  "hover-card": (
    <div className={`${PANEL} flex w-72 items-center gap-3 rounded-xl p-4`}>
      <Avatar size="lg">
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <span>
        <span className="block font-semibold">Ada Lin</span>
        <span className="text-muted-foreground">Design lead, joined in 2024</span>
      </span>
    </div>
  ),
  popover: (
    <div className={`${PANEL} grid w-64 gap-3 rounded-xl p-4`}>
      <span className="font-semibold">Share this page</span>
      <Button size="sm">Copy link</Button>
    </div>
  ),
  sheet: (
    <div
      className={`${PANEL} ui-shape -my-20 ml-auto -mr-8 grid h-96 w-56 content-center gap-3 p-6`}
    >
      <span className="text-base font-semibold">Your basket</span>
      <span className="text-muted-foreground">2 items, £48</span>
      <Button size="sm">Check out</Button>
    </div>
  ),
  sonner: (
    <div className={`${PANEL} w-72 rounded-lg p-4`}>
      <span className="block font-semibold">Settings saved</span>
      <span className="text-muted-foreground">They apply from the next build.</span>
    </div>
  ),
  toast: (
    <div className={`${PANEL} flex w-72 items-center justify-between rounded-lg p-4`}>
      Link copied
      <Button size="xs" variant="outline">
        Undo
      </Button>
    </div>
  ),
  tooltip: (
    <div className="grid justify-items-center gap-2">
      <span className="ui-solid rounded-md bg-primary px-2.5 py-1 text-xs text-primary-foreground">
        Copies the address
      </span>
      <Button variant="outline">Copy</Button>
    </div>
  ),
};
