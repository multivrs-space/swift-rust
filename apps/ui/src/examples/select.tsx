import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export default function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-1.5">
      <Label htmlFor="role">Role</Label>
      <Select id="role" defaultValue="editor">
        <option value="viewer">Viewer</option>
        <option value="editor">Editor</option>
        <option value="owner">Owner</option>
      </Select>
    </div>
  );
}
