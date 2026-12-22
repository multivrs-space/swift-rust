"use client";

import {
  Menubar,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
} from "@/components/ui/menubar";

export default function Example() {
  return (
    <Menubar aria-label="Editor">
      <MenubarMenu value="file" label="File">
        <MenubarItem>
          New <MenubarShortcut>⌘N</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>Open…</MenubarItem>
        <MenubarSeparator />
        <MenubarItem disabled>Print</MenubarItem>
      </MenubarMenu>
      <MenubarMenu value="edit" label="Edit">
        <MenubarItem>
          Undo <MenubarShortcut>⌘Z</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>Find</MenubarItem>
      </MenubarMenu>
    </Menubar>
  );
}
