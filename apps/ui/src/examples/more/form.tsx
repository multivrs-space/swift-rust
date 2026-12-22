"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

/** Check it when it is sent: Read the values with `FormData`, and give each `FormField` its own `error`. The field links the message to its input for you. */
export function Validated() {
  const [errors, setErrors] = useState<{ name?: string; age?: string }>({});
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const found = {
      name: form.get("name") ? undefined : "Tell us your name.",
      age: Number(form.get("age")) >= 18 ? undefined : "You must be 18 or older.",
    };
    setErrors(found);
    setSent(!found.name && !found.age);
  };
  if (sent) return <p className="text-sm">Thanks. You're on the list.</p>;
  return (
    <Form className="w-full max-w-sm" onSubmit={submit} noValidate>
      <FormField label="Name" error={errors.name}>
        <Input name="name" autoComplete="name" />
      </FormField>
      <FormField label="Age" error={errors.age}>
        <Input name="age" inputMode="numeric" />
      </FormField>
      <Button type="submit">Join</Button>
    </Form>
  );
}

/** Two on one line: Put short fields that belong together in a grid. They stack again on a phone. */
export function SideBySide() {
  return (
    <Form className="w-full max-w-md">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="City">
          <Input name="city" autoComplete="address-level2" />
        </FormField>
        <FormField label="Country">
          <Select name="country" defaultValue="pt">
            <option value="gh">Ghana</option>
            <option value="pt">Portugal</option>
          </Select>
        </FormField>
      </div>
      <Button type="button">Save address</Button>
    </Form>
  );
}

/** While it is being sent: Turn the button off and say what is happening, so nobody sends it twice. */
export function Sending() {
  const [sending, setSending] = useState(false);
  return (
    <Form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setSending(true);
        setTimeout(() => setSending(false), 1500);
      }}
    >
      <FormField label="Your question">
        <Input name="question" required />
      </FormField>
      <Button type="submit" disabled={sending}>
        {sending ? "Sending…" : "Send"}
      </Button>
    </Form>
  );
}
