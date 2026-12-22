"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DirectionProvider } from "@/components/ui/direction";
import { Input } from "@/components/ui/input";

/** Switch it: Everything inside turns round, including the text box. Use classes such as `ms-2` and `text-start` in your own code, so that it follows too. */
export function Switchable() {
  const [dir, setDir] = useState<"ltr" | "rtl">("rtl");
  return (
    <DirectionProvider dir={dir}>
      <div className="grid w-full max-w-xs gap-3">
        <Input aria-label="Search" placeholder={dir === "rtl" ? "ابحث" : "Search"} />
        <Button variant="outline" onClick={() => setDir(dir === "rtl" ? "ltr" : "rtl")}>
          {dir === "rtl" ? "English" : "العربية"}
        </Button>
      </div>
    </DirectionProvider>
  );
}
