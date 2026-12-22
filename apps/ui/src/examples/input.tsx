import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Label htmlFor="work-email">Work email</Label>
      <Input id="work-email" type="email" autoComplete="email" placeholder="ada@example.com" />
    </div>
  );
}
