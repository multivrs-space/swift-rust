"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Something to read: The content scrolls when it is taller than the screen. The title and the buttons stay in reach. */
export function LongText() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Read the house rules</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>House rules</DialogTitle>
        <div
          // biome-ignore lint/a11y/noNoninteractiveTabindex: lets the keyboard scroll it
          tabIndex={0}
          className="grid max-h-64 gap-3 overflow-y-auto text-sm text-muted-foreground"
        >
          {[
            "Arrive after 15:00.",
            "Leave by 11:00.",
            "No smoking indoors.",
            "Pets are welcome.",
          ].map((rule) => (
            <p key={rule} className="py-3">
              {rule}
            </p>
          ))}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Don't lose what someone typed: `closeOnOutsidePress={false}` ignores a stray click on the page behind. Escape and your buttons still close it. */
export function StaysOpen() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Write a review</Button>
      </DialogTrigger>
      <DialogContent closeOnOutsidePress={false}>
        <DialogTitle>How was your stay?</DialogTitle>
        <textarea
          aria-label="Your review"
          rows={4}
          className="w-full rounded-lg border border-input bg-transparent p-3 text-sm"
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Send</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Close it when the work is done: Keep `open` in state, and set it to false after your request finishes. Until then the button shows that it is busy. */
export function CloseWhenDone() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    await new Promise((done) => setTimeout(done, 1200));
    setBusy(false);
    setOpen(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Invite Lin</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Invite Lin?</DialogTitle>
        <DialogDescription>We send an email with a link that works for a day.</DialogDescription>
        <DialogFooter>
          <Button disabled={busy} onClick={send}>
            {busy ? "Sending" : "Send invite"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
