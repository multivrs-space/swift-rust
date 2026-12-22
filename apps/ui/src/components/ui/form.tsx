import * as React from "react";
import { cn } from "@/lib/utils";

export function Form({ className, ...props }: React.FormHTMLAttributes<HTMLFormElement>) {
  return <form className={cn("space-y-4", className)} {...props} />;
}

export interface FormFieldProps {
  label?: string;
  description?: string;
  error?: string;
  /** One form control. It is given the id, error state and description for you. */
  children: React.ReactNode;
}

export function FormField({ label, description, error, children }: FormFieldProps) {
  const fallbackId = React.useId();
  const control = React.isValidElement<{ id?: string }>(children) ? children : null;
  const id = control?.props.id ?? fallbackId;
  const note = error ?? description;
  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
      ) : null}
      {control
        ? React.cloneElement(
            control as React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>>,
            {
              id,
              "aria-invalid": error ? true : undefined,
              "aria-describedby": note ? `${id}-note` : undefined,
            },
          )
        : children}
      {note ? (
        <p
          id={`${id}-note`}
          className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}
        >
          {note}
        </p>
      ) : null}
    </div>
  );
}
