import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

/** In groups: `optgroup` puts a heading over options that belong together. */
export function Grouped() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="native-stop">Stop</Label>
      <NativeSelect id="native-stop">
        <optgroup label="Red line">
          <option>Harbour</option>
          <option>Market</option>
        </optgroup>
        <optgroup label="Blue line">
          <option>Museum</option>
          <option>Airport</option>
        </optgroup>
      </NativeSelect>
    </div>
  );
}

/** Nothing chosen yet: Start with an empty option that can't be picked again. Then nobody sends your default by accident. */
export function Unchosen() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="native-size">Size</Label>
      <NativeSelect id="native-size" defaultValue="" required>
        <option value="" disabled>
          Choose a size
        </option>
        <option>Small</option>
        <option>Medium</option>
        <option disabled>Large (sold out)</option>
      </NativeSelect>
    </div>
  );
}

/** Sent with a form: It is an ordinary form control, so it sends its value by `name` with no code of yours. */
export function InForm() {
  return (
    <form className="flex items-end gap-2" onSubmit={(event) => event.preventDefault()}>
      <div className="grid gap-2">
        <Label htmlFor="native-delivery">Delivery</Label>
        <NativeSelect id="native-delivery" name="delivery" defaultValue="home">
          <option value="home">To my door</option>
          <option value="shop">Pick up in the shop</option>
        </NativeSelect>
      </div>
      <Button type="submit">Next</Button>
    </form>
  );
}
