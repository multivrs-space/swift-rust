"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/** A small form: Close it after saving by keeping `open` in state. For more than three fields, use a Dialog. */
export function SmallForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Untitled");
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">{name}</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Rename">
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setName(String(new FormData(event.currentTarget).get("name")) || "Untitled");
            setOpen(false);
          }}
        >
          <Label htmlFor="popover-name">Name</Label>
          <Input id="popover-name" name="name" defaultValue={name} />
          <Button type="submit" size="sm">
            Rename
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

/** Which side it lines up with: `align` matches one edge of the button, or its centre. Use `end` near the right of the screen. */
export function Alignment() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {(["start", "center", "end"] as const).map((align) => (
        <Popover key={align}>
          <PopoverTrigger asChild>
            <Button variant="outline">{align}</Button>
          </PopoverTrigger>
          <PopoverContent align={align}>Lined up with the {align}.</PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

/** A few filters: Changes apply at once, so the popover needs no button to save. */
export function Filters() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Filters</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Filters" className="grid gap-3 text-sm">
        {["Sea view", "Breakfast", "Free to cancel"].map((name) => (
          <label key={name} className="flex items-center gap-2">
            <Checkbox /> {name}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}
