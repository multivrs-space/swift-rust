"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Command } from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const ITEMS = [
  { id: "orders", label: "Orders", group: "Go to" },
  { id: "customers", label: "Customers", group: "Go to" },
  { id: "refund", label: "Refund an order", group: "Do" },
];

/** In a dialog, with a shortcut: Open it with a key from anywhere on the page. Keep a button too, for people on phones and for those who don't know the shortcut. */
export function WithShortcut() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "j" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Find anything (⌘J)
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0">
          <DialogTitle className="sr-only">Find anything</DialogTitle>
          <Command items={ITEMS} onSelect={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Nothing found: `emptyText` is a chance to help. Suggest something that will work. */
export function NothingFound() {
  return (
    <Command
      className="w-full max-w-md"
      placeholder="Try typing “zebra”"
      emptyText="No match. Try “orders” or “refund”."
      items={ITEMS}
    />
  );
}

/** In groups, with shortcuts: Items with the same `group` are listed together. `shortcut` only shows the keys; listening for them is up to you. */
export function Grouped() {
  return (
    <Command
      className="w-full max-w-md"
      label="Go to or do"
      items={[
        { id: "orders", label: "Orders", group: "Go to" },
        { id: "customers", label: "Customers", group: "Go to" },
        { id: "new", label: "New order", group: "Do", shortcut: "N" },
        { id: "export", label: "Export as CSV", group: "Do", shortcut: "E" },
      ]}
    />
  );
}
