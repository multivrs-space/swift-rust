import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function Example() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="site-name">Site name</FieldLabel>
        <Input id="site-name" aria-describedby="site-name-help" defaultValue="Harbour" />
        <FieldDescription id="site-name-help">Shown in the browser tab.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="site-url">Address</FieldLabel>
        <Input
          id="site-url"
          aria-invalid
          aria-describedby="site-url-error"
          defaultValue="har bour"
        />
        <FieldError id="site-url-error">Remove the space.</FieldError>
      </Field>
    </FieldGroup>
  );
}
