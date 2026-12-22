"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/** From each side: `side` decides where it comes from. Use the left for menus, the right for details, and the top or bottom for short notes. */
export function Sides() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {(["left", "right", "top", "bottom"] as const).map((side) => (
        <Sheet key={side} side={side}>
          <SheetTrigger asChild>
            <Button variant="outline">{side}</Button>
          </SheetTrigger>
          <SheetContent>
            <SheetTitle>From the {side}</SheetTitle>
            <SheetDescription>Press Escape to close it.</SheetDescription>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

/** Edit without losing your place: The page stays visible beside it. Good for changing one item in a list. */
export function EditForm() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Edit address</Button>
      </SheetTrigger>
      <SheetContent closeOnOutsidePress={false}>
        <SheetTitle>Edit address</SheetTitle>
        <SheetDescription>Used for your next order.</SheetDescription>
        <div className="grid gap-1.5">
          <Label htmlFor="sheet-street">Street</Label>
          <Input id="sheet-street" defaultValue="12 Quay Street" />
        </div>
        <SheetClose asChild>
          <Button className="mt-auto">Save</Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}
