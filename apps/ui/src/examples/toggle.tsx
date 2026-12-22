"use client";

import { useState } from "react";
import { Toggle } from "@/components/ui/toggle";

export default function Example() {
  const [bold, setBold] = useState(true);
  return (
    <Toggle variant="outline" pressed={bold} onClick={() => setBold(!bold)}>
      Bold
    </Toggle>
  );
}
