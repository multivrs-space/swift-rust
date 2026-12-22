"use client";

import { useState } from "react";
import { Command } from "@/components/ui/command";

export default function Example() {
  const [chosen, setChosen] = useState("nothing yet");
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Command
        items={[
          { id: "new", label: "New project", group: "Create", shortcut: "N" },
          { id: "invite", label: "Invite someone", group: "Create" },
          { id: "theme", label: "Change theme", group: "Settings", shortcut: "T" },
          { id: "billing", label: "Open billing", group: "Settings" },
        ]}
        onSelect={(item) => setChosen(item.label)}
      />
      <p className="text-sm text-muted-foreground">Last chosen: {chosen}</p>
    </div>
  );
}
