"use client";

import { useState } from "react";
import { Menubar, MenubarItem, MenubarMenu, MenubarSeparator } from "@/components/ui/menubar";

/** Doing something: Each item is a button, so give it an `onClick`. Arrow keys move between menus and items. */
export function WithActions() {
  const [size, setSize] = useState(16);
  return (
    <div className="grid justify-items-center gap-6">
      <Menubar aria-label="Text">
        <MenubarMenu value="view" label="View">
          <MenubarItem keepOpen onClick={() => setSize(size + 2)}>
            Larger text
          </MenubarItem>
          <MenubarItem keepOpen onClick={() => setSize(size - 2)}>
            Smaller text
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem onClick={() => setSize(16)}>Normal size</MenubarItem>
        </MenubarMenu>
        <MenubarMenu value="help" label="Help">
          <MenubarItem asChild>
            <a href="/docs">Open the guide</a>
          </MenubarItem>
        </MenubarMenu>
      </Menubar>
      <p style={{ fontSize: size }}>The quick brown fox</p>
    </div>
  );
}
