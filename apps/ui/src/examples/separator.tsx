import { Separator } from "@/components/ui/separator";

export default function Example() {
  return (
    <div className="w-full max-w-xs text-sm">
      <p>Account</p>
      <Separator className="my-3" />
      <div className="flex h-5 items-center gap-3">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Support</span>
      </div>
    </div>
  );
}
