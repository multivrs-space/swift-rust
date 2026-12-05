"use client";
import { useState } from "react";
import { useParams, usePathname } from "swift-rust/router";

export function LayoutCounter() {
  const [n, setN] = useState(0);
  return (
    <button type="button" data-layout-counter onClick={() => setN(n + 1)}>
      layout:{n}
    </button>
  );
}

export function PathLabel() {
  return <span data-pathname>{usePathname()}</span>;
}

export function ParamsLabel() {
  return <span data-params>{JSON.stringify(useParams())}</span>;
}
