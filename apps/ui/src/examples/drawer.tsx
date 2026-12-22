"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

export default function Example() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Filter orders</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filter orders</DrawerTitle>
          <DrawerDescription>Show only what still needs work.</DrawerDescription>
        </DrawerHeader>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox defaultChecked /> Not shipped yet
        </label>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Show orders</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
