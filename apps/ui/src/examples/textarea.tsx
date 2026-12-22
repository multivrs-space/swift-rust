import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Label htmlFor="feedback">What could be better?</Label>
      <Textarea id="feedback" rows={4} />
    </div>
  );
}
