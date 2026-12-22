"use client";

import { useState } from "react";
import { InputOTP } from "@/components/ui/input-otp";

/** Check it straight away: `onComplete` runs when the last digit is in, so people don't have to press a button. Here, the right code is 1234. */
export function CheckWhenFull() {
  const [message, setMessage] = useState("Enter 1234");
  return (
    <div className="flex flex-col items-center gap-3 text-sm">
      <InputOTP
        length={4}
        label="Door code"
        onComplete={(code) => setMessage(code === "1234" ? "Come in" : "Wrong code. Try again.")}
      />
      <p role="status" className="text-muted-foreground">
        {message}
      </p>
    </div>
  );
}

/** Turned off: Use `disabled` while you check the code. */
export function Disabled() {
  return <InputOTP length={6} label="Code" value="402913" disabled />;
}

/** Four digits: Set `length` to the number of characters in your code. */
export function Short() {
  return <InputOTP length={4} label="Door code" />;
}
