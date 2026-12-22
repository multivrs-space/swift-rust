"use client";

import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Behind three dots: A common place for actions on one row or card. The button has no words, so give it an `aria-label` that names the item. */
export function RowActions() {
  return (
    <div className="flex w-full max-w-xs items-center justify-between rounded-xl border border-border bg-card p-3 text-sm text-card-foreground">
      Invoice 1042
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Actions for invoice 1042">
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Download</DropdownMenuItem>
          <DropdownMenuItem>Send again</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive">Cancel invoice</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Choices that stay open: With `keepOpen`, people can turn several things on without opening the menu each time. */
export function ShowColumns() {
  const [shown, setShown] = useState(["Name", "Total"]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Columns ({shown.length})</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {["Name", "Date", "Total"].map((name) => (
          <DropdownMenuItem
            key={name}
            keepOpen
            onClick={() =>
              setShown(shown.includes(name) ? shown.filter((n) => n !== name) : [...shown, name])
            }
          >
            <span aria-hidden className="w-4">
              {shown.includes(name) && "✓"}
            </span>
            {name}
            <span className="sr-only">{shown.includes(name) ? ", shown" : ", hidden"}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Links in a menu: With `asChild`, an item becomes a real link that opens in a new tab like any other. */
export function WithLinks() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Help</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem asChild>
          <a href="/docs">Read the guide</a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/docs/components">See every component</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
