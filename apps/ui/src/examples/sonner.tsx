"use client";

import { Button } from "@/components/ui/button";
import { Toaster, toast } from "@/components/ui/sonner";

export default function Example() {
  return (
    <>
      <Button
        onClick={() => toast("Settings saved", { description: "They apply now.", tone: "success" })}
      >
        Save settings
      </Button>
      <Toaster />
    </>
  );
}
