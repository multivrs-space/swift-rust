"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export default function Example() {
  const [zoom, setZoom] = useState(100);
  return (
    <ButtonGroup aria-label="Zoom">
      <Button variant="outline" aria-label="Zoom out" onClick={() => setZoom(zoom - 10)}>
        −
      </Button>
      <Button variant="outline" onClick={() => setZoom(100)}>
        {zoom}%
      </Button>
      <Button variant="outline" aria-label="Zoom in" onClick={() => setZoom(zoom + 10)}>
        +
      </Button>
    </ButtonGroup>
  );
}
