"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** With a limit: Count what is left, and announce it only when it runs low. `aria-live` on every letter would never stop talking. */
export function WithLimit() {
  const [text, setText] = useState("");
  const left = 140 - text.length;
  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="textarea-bio">Bio</Label>
      <Textarea
        id="textarea-bio"
        maxLength={140}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <p
        aria-live={left <= 20 ? "polite" : "off"}
        className="text-right text-xs tabular-nums text-muted-foreground"
      >
        {left} left
      </p>
    </div>
  );
}

/** Grows with the text: The class `field-sizing-content` makes the box as tall as its text. Browsers that don't know it show a scrollbar. */
export function Growing() {
  return (
    <Textarea
      aria-label="Message"
      placeholder="Write a few lines"
      className="field-sizing-content max-h-60 max-w-sm resize-none"
    />
  );
}

/** With a mistake: Use the `destructive` variant together with a message that says what to do. */
export function WithError() {
  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="textarea-reason">Why are you returning it?</Label>
      <Textarea
        id="textarea-reason"
        variant="destructive"
        aria-invalid
        aria-describedby="textarea-reason-error"
      />
      <p id="textarea-reason-error" className="text-sm text-destructive">
        Write a sentence or two, so we can help.
      </p>
    </div>
  );
}
