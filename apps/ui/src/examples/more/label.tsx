import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Say what is optional: Most forms ask only for what they need, so mark the few boxes that can be left empty. */
export function Optional() {
  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="label-company">
        Company <span className="font-normal text-muted-foreground">(optional)</span>
      </Label>
      <Input id="label-company" autoComplete="organization" />
    </div>
  );
}

/** Around a checkbox: Pressing the words ticks the box, which gives people more room to aim. */
export function AroundCheckbox() {
  return (
    <Label className="flex items-center gap-2">
      <Checkbox /> Remember this device
    </Label>
  );
}

/** When something is wrong: The `destructive` variant matches the mistake below the field. */
export function WithError() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Label htmlFor="label-email" variant="destructive">
        Email
      </Label>
      <Input
        id="label-email"
        variant="destructive"
        defaultValue="ada@"
        aria-invalid
        aria-describedby="label-email-error"
      />
      <p id="label-email-error" className="text-sm text-destructive">
        Finish the address, like ada@example.com.
      </p>
    </div>
  );
}
