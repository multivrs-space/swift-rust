import { Checkbox } from "@/components/ui/checkbox";

export default function Example() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <label className="flex items-center gap-2">
        <Checkbox defaultChecked /> Email me when a build fails
      </label>
      <label className="flex items-center gap-2">
        <Checkbox /> Send a weekly summary
      </label>
    </div>
  );
}
