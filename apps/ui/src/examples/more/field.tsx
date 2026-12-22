"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/** Check after someone leaves the box: An error that appears while they are still typing feels like being interrupted. Wait for `onBlur`. */
export function CheckOnLeave() {
  const [error, setError] = useState("");
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="field-email">Email</FieldLabel>
      <Input
        id="field-email"
        type="email"
        aria-invalid={!!error}
        aria-describedby={error ? "field-email-error" : undefined}
        onBlur={(event) =>
          setError(event.target.value.includes("@") ? "" : "Write it like ada@example.com.")
        }
      />
      {error && <FieldError id="field-email-error">{error}</FieldError>}
    </Field>
  );
}

/** With any control: A `Field` only sets the spacing, so it works around a text area, a select or your own component. */
export function AnyControl() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="field-note">Note for the driver</FieldLabel>
      <Textarea id="field-note" rows={2} aria-describedby="field-note-help" />
      <FieldDescription id="field-note-help">Optional. For example, a door code.</FieldDescription>
    </Field>
  );
}

/** Beside its label: Set a row direction for a checkbox, where the label belongs on the right. */
export function Inline() {
  return (
    <Field className="flex-row items-center gap-2">
      <Checkbox id="field-news" />
      <FieldLabel htmlFor="field-news">Send me news once a month</FieldLabel>
    </Field>
  );
}
