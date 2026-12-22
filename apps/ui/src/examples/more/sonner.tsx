"use client";

import { Button } from "@/components/ui/button";
import { Toaster, toast } from "@/components/ui/sonner";

/** From anywhere: `toast` is an ordinary function. You can call it after a request finishes, even outside a component. Add the `Toaster` once, in your layout. */
export function AfterRequest() {
  const save = async () => {
    await new Promise((done) => setTimeout(done, 600));
    toast("Saved", { tone: "success" });
  };
  return (
    <>
      <Button variant="outline" onClick={save}>
        Save draft
      </Button>
      <Toaster />
    </>
  );
}

/** When it goes wrong: Say what happened and what to do. Anything that people must not miss belongs on the page, because a toast goes away. */
export function Failed() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          toast("We couldn't send it", {
            description: "You're offline. We'll try again when you're back.",
            tone: "error",
          })
        }
      >
        Send while offline
      </Button>
      <Toaster duration={8000} />
    </>
  );
}
