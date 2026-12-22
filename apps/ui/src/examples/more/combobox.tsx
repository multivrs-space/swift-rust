"use client";

import { useState } from "react";
import { Combobox } from "@/components/ui/combobox";

const PEOPLE = [
  { value: "ada", label: "Ada Obi" },
  { value: "lin", label: "Lin Kovač" },
  { value: "sam", label: "Sam Mbeki" },
];

/** Your own words: Change the text in the search box, and what people read when nothing matches. Tell them what to do next. */
export function CustomWords() {
  return (
    <Combobox
      label="Reviewer"
      placeholder="Choose a reviewer"
      searchPlaceholder="Type a name"
      emptyText="Nobody by that name. Invite them first."
      options={PEOPLE}
    />
  );
}

/** Use what was chosen: `onValueChange` gives you the `value`, not the label. Look the rest up in your own list. */
export function WithResult() {
  const [id, setId] = useState("");
  const person = PEOPLE.find((one) => one.value === id);
  return (
    <div className="flex flex-col items-center gap-3 text-sm">
      <Combobox label="Assign to" value={id} onValueChange={setId} options={PEOPLE} />
      <p className="text-muted-foreground">
        {person ? `${person.label} gets an email` : "Nobody is assigned"}
      </p>
    </div>
  );
}

/** In a form field: Give it the same label as the field, and say below what the choice changes. */
export function InField() {
  const [zone, setZone] = useState("lagos");
  return (
    <div className="grid w-full max-w-xs gap-2 text-sm">
      <span className="font-medium">Time zone</span>
      <Combobox
        label="Time zone"
        value={zone}
        onValueChange={setZone}
        options={[
          { value: "lagos", label: "Lagos" },
          { value: "lisbon", label: "Lisbon" },
          { value: "oslo", label: "Oslo" },
          { value: "seoul", label: "Seoul" },
        ]}
      />
      <p className="text-muted-foreground">Reminders arrive at 9:00 there.</p>
    </div>
  );
}
