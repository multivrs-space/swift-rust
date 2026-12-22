import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

/** In groups: Long lists are easier to scan with headings. Use `optgroup`, as in ordinary HTML. */
export function Grouped() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="select-meal">Meal</Label>
      <Select id="select-meal">
        <optgroup label="Lunch">
          <option>Soup</option>
          <option>Sandwich</option>
        </optgroup>
        <optgroup label="Dinner">
          <option>Risotto</option>
          <option>Grilled fish</option>
        </optgroup>
      </Select>
    </div>
  );
}

/** Turned off: Say what has to happen first. */
export function Disabled() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="select-city">City</Label>
      <Select id="select-city" disabled aria-describedby="select-city-help">
        <option>All cities</option>
      </Select>
      <p id="select-city-help" className="text-sm text-muted-foreground">
        Choose a country first.
      </p>
    </div>
  );
}

/** With a mistake: Mark the control with `aria-invalid`, and say below what to do. */
export function WithError() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="select-room">Room</Label>
      <Select id="select-room" aria-invalid aria-describedby="select-room-error" defaultValue="">
        <option value="" disabled>
          Choose one
        </option>
        <option>Attic</option>
        <option>Studio</option>
      </Select>
      <p id="select-room-error" className="text-sm text-destructive">
        Choose a room to go on.
      </p>
    </div>
  );
}
