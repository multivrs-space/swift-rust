import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Label htmlFor="full-name">Full name</Label>
      <Input id="full-name" autoComplete="name" />
    </div>
  );
}
