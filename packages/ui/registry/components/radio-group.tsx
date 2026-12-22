"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

const RadioGroupContext = React.createContext<{
  value: string;
  setValue: (v: string) => void;
  name: string;
} | null>(null);

export function RadioGroup({
  value: controlled,
  onValueChange,
  defaultValue,
  name,
  className,
  children,
  ...props
}: Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> & {
  value?: string;
  onValueChange?: (v: string) => void;
  defaultValue?: string;
  name?: string;
}) {
  const [internal, setInternal] = React.useState(defaultValue ?? "");
  const fallbackName = React.useId();
  const value = controlled ?? internal;
  const setValue = (v: string) => {
    if (controlled === undefined) setInternal(v);
    onValueChange?.(v);
  };
  return (
    <RadioGroupContext.Provider value={{ value, setValue, name: name ?? fallbackName }}>
      <div role="radiogroup" className={cn("grid gap-1", className)} {...props}>
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
}

export function RadioGroupItem({
  value,
  label,
  disabled,
  className,
}: {
  value: string;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const ctx = React.useContext(RadioGroupContext);
  const active = ctx?.value === value;
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-md p-2 text-sm transition-colors hover:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring/50",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded-full border transition-colors",
          active ? "border-primary" : "ui-outline border-input",
        )}
      >
        {active ? <span className="ui-fill size-2 rounded-full bg-primary" /> : null}
      </span>
      <input
        type="radio"
        name={ctx?.name}
        value={value}
        checked={active}
        disabled={disabled}
        onChange={() => ctx?.setValue(value)}
        className="sr-only"
      />
      {label}
    </label>
  );
}
