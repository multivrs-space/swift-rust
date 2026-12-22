import { InputGroup, InputGroupAddon } from "@/components/ui/input-group";

export default function Example() {
  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>https://</InputGroupAddon>
      <input aria-label="Domain" placeholder="example.com" />
    </InputGroup>
  );
}
