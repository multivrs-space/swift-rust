import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** With a mistake: Turn it red with the `destructive` variant, and say how to fix it in words. `aria-describedby` makes a screen reader read the message with the box. */
export function WithError() {
  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="input-code">Discount code</Label>
      <Input
        id="input-code"
        variant="destructive"
        aria-invalid
        aria-describedby="input-code-error"
        defaultValue="SPRING"
      />
      <p id="input-code-error" className="text-sm text-destructive">
        This code ended on 1 May.
      </p>
    </div>
  );
}

/** Beside a button: They are the same height at the same size, so they line up. */
export function WithButton() {
  return (
    <form className="flex w-full max-w-sm gap-2">
      <Input type="email" aria-label="Email" placeholder="Your email" className="flex-1" />
      <Button type="button">Subscribe</Button>
    </form>
  );
}

/** Kinds of input: The `type` decides the keyboard on a phone and the picker in a browser. Always choose the closest one. */
export function Types() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Input type="tel" aria-label="Phone" placeholder="Phone" autoComplete="tel" />
      <Input type="date" aria-label="Date of birth" />
      <Input type="file" aria-label="Photo" />
    </div>
  );
}

/** Sizes: Use the size of the buttons around it. */
export function Sizes() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Input size="sm" aria-label="Small" placeholder="Small" />
      <Input aria-label="Default" placeholder="Default" />
      <Input size="lg" aria-label="Large" placeholder="Large" />
    </div>
  );
}
