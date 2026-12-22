import { Button } from "@/components/ui/button";
import { Form, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export default function Example() {
  return (
    <Form className="w-full max-w-sm" method="post">
      <FormField label="Email" description="We send the receipt here.">
        <Input name="email" type="email" autoComplete="email" />
      </FormField>
      <FormField label="Postcode" error="Enter a postcode.">
        <Input name="postcode" autoComplete="postal-code" />
      </FormField>
      <Button type="button">Continue</Button>
    </Form>
  );
}
