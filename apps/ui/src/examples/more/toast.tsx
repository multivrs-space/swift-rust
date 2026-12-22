"use client";

import { Button } from "@/components/ui/button";
import { ToastProvider, type ToastTone, useToast } from "@/components/ui/toast";

const TONES: [ToastTone, string][] = [
  ["success", "Your changes are live"],
  ["error", "That file is too large"],
  ["default", "Lin is editing this page"],
];

function ToneButtons() {
  const { push } = useToast();
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {TONES.map(([tone, message]) => (
        <Button key={tone} variant="outline" onClick={() => push(message, tone)}>
          {tone}
        </Button>
      ))}
    </div>
  );
}

/** Tones: The second argument of `push` sets the colour. Leave it out for ordinary news. */
export function Tones() {
  return (
    <ToastProvider>
      <ToneButtons />
    </ToastProvider>
  );
}

function SlowButton() {
  const { push } = useToast();
  return <Button onClick={() => push("You have ten seconds to read this")}>Show for longer</Button>;
}

/** Stay longer: `duration` is in milliseconds, and applies to every toast from that provider. Give long messages more time. */
export function Longer() {
  return (
    <ToastProvider duration={10_000}>
      <SlowButton />
    </ToastProvider>
  );
}
