"use client";
import { useId, useState } from "react";

// Ids from useId must match between the server HTML and the browser tree, or
// labels and aria attributes point at elements that don't exist after an update.
export function IdField({ label }: { label: string }) {
  const id = useId();
  const hintId = useId();
  const [touched, setTouched] = useState(false);
  return (
    <p data-id-field={label}>
      <label htmlFor={id}>{label}</label>
      <input aria-describedby={hintId} id={id} onFocus={() => setTouched(true)} />
      <span id={hintId}>{touched ? "editing" : "hint"}</span>
    </p>
  );
}
