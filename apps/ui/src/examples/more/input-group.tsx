"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group";

/** At the end: Put a unit after the box with `align="end"`, so that nobody has to guess it. */
export function Unit() {
  return (
    <InputGroup className="max-w-[12rem]">
      <input aria-label="Weight in kilograms" inputMode="decimal" defaultValue="2.5" />
      <InputGroupAddon align="end">kg</InputGroupAddon>
    </InputGroup>
  );
}

/** Search, with a button to clear it: An addon can hold an icon or a button. Show the button only when there is something to clear. */
export function Searching() {
  const [query, setQuery] = useState("lamp");
  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <Search className="size-4" aria-hidden />
      </InputGroupAddon>
      <input
        aria-label="Search products"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query && (
        <InputGroupAddon align="end">
          <button type="button" onClick={() => setQuery("")}>
            Clear
          </button>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

/** Show a password: Let people check what they typed. The button changes the input's type and says what it does. */
export function Password() {
  const [visible, setVisible] = useState(false);
  return (
    <InputGroup className="max-w-sm">
      <input
        type={visible ? "text" : "password"}
        aria-label="New password"
        autoComplete="new-password"
        defaultValue="orange-harbour-42"
      />
      <InputGroupAddon align="end">
        <button type="button" onClick={() => setVisible(!visible)}>
          {visible ? "Hide" : "Show"}
        </button>
      </InputGroupAddon>
    </InputGroup>
  );
}
