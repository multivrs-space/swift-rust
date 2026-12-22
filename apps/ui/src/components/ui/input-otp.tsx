"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputOTPProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  /** Names the group of boxes. */
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function InputOTP({
  length = 6,
  value: controlled,
  defaultValue = "",
  onChange,
  onComplete,
  label = "One-time code",
  disabled,
  className,
}: InputOTPProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const value = (controlled ?? internal).slice(0, length);
  const boxes = React.useRef<Array<HTMLInputElement | null>>([]);

  const update = (next: string, focus: number) => {
    if (controlled === undefined) setInternal(next);
    onChange?.(next);
    if (next.length === length) onComplete?.(next);
    boxes.current[Math.max(0, Math.min(length - 1, focus))]?.focus();
  };

  const enter = (index: number, text: string) => {
    const digits = text.replace(/\D/g, "");
    if (!digits) return;
    const at = Math.min(index, value.length);
    const next = (value.slice(0, at) + digits + value.slice(at + digits.length)).slice(0, length);
    update(next, at + digits.length);
  };

  return (
    <fieldset disabled={disabled} className={cn("flex items-center gap-2", className)}>
      <legend className="sr-only">{label}</legend>
      {Array.from({ length }, (_, index) => (
        <input
          // biome-ignore lint/suspicious/noArrayIndexKey: each box is its position
          key={index}
          ref={(element) => {
            boxes.current[index] = element;
          }}
          aria-label={`Digit ${index + 1} of ${length}`}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          value={value[index] ?? ""}
          onFocus={(event) => event.target.select()}
          onChange={(event) => {
            const typed = event.target.value;
            const previous = value[index] ?? "";
            enter(index, typed.length === 2 ? typed.replace(previous, "") : typed);
          }}
          onPaste={(event) => {
            event.preventDefault();
            enter(index, event.clipboardData.getData("text"));
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace") {
              event.preventDefault();
              const at = value[index] ? index : index - 1;
              if (at >= 0) update(value.slice(0, at) + value.slice(at + 1), at);
            } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              boxes.current[index + (event.key === "ArrowLeft" ? -1 : 1)]?.focus();
            }
          }}
          className="ui-field size-10 rounded-lg border border-input bg-background text-center text-lg font-medium tabular-nums shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50"
        />
      ))}
    </fieldset>
  );
}
