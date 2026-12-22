"use client";

import { useState } from "react";
import { InputOTP } from "@/components/ui/input-otp";

export default function Example() {
  const [code, setCode] = useState("");
  return (
    <div className="flex flex-col items-center gap-3">
      <InputOTP length={6} label="Code from your email" value={code} onChange={setCode} />
      <p className="text-sm text-muted-foreground">
        {code.length === 6 ? "All digits entered" : "Type or paste the code"}
      </p>
    </div>
  );
}
