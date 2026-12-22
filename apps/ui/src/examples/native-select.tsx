import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

export default function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-1.5">
      <Label htmlFor="time-zone">Time zone</Label>
      <NativeSelect id="time-zone" defaultValue="lisbon">
        <option value="lagos">Lagos</option>
        <option value="lisbon">Lisbon</option>
        <option value="tokyo">Tokyo</option>
      </NativeSelect>
    </div>
  );
}
