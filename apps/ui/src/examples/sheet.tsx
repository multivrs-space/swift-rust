"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Example() {
  return (
    <Sheet side="right">
      <SheetTrigger asChild>
        <Button variant="outline">Open basket</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle>Basket</SheetTitle>
        <SheetDescription>Two items, €48.00</SheetDescription>
        <SheetClose asChild>
          <Button className="mt-auto">Keep shopping</Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}
