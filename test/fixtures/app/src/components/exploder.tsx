"use client";
import { useState } from "react";

export function Exploder() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error("client failure");
  return (
    <button type="button" data-explode onClick={() => setBroken(true)}>
      Break it
    </button>
  );
}
