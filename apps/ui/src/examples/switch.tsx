import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function Example() {
  return (
    <div className="flex w-full max-w-xs items-center justify-between text-sm">
      <Label htmlFor="backups">Nightly backups</Label>
      <Switch id="backups" defaultChecked />
    </div>
  );
}
