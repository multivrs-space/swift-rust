"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

/** A list of actions: On a phone, large buttons at the bottom of the screen are the easiest to reach. */
export function Actions() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Photo options</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>towers.jpg</DrawerTitle>
        <div className="grid gap-2">
          {["Share", "Add to album", "Delete"].map((action) => (
            <DrawerClose key={action} asChild>
              <Button size="lg" variant={action === "Delete" ? "destructive" : "secondary"}>
                {action}
              </Button>
            </DrawerClose>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** Pick a number: Keep the value in state outside the drawer, so that it is still there after it closes. */
export function WithValue() {
  const [guests, setGuests] = useState(2);
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">{guests} guests</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>How many people?</DrawerTitle>
        <DrawerDescription>Children count too.</DrawerDescription>
        <div className="flex items-center justify-center gap-6">
          <Button
            size="icon"
            variant="outline"
            aria-label="One fewer"
            disabled={guests === 1}
            onClick={() => setGuests(guests - 1)}
          >
            −
          </Button>
          <output className="text-4xl font-semibold tabular-nums">{guests}</output>
          <Button
            size="icon"
            variant="outline"
            aria-label="One more"
            onClick={() => setGuests(guests + 1)}
          >
            +
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
