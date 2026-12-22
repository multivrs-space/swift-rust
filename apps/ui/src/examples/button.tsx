import { Button } from "@/components/ui/button";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Save changes</Button>
      <Button variant="outline">Cancel</Button>
      <Button variant="ghost" asChild>
        <a href="/docs">Read the docs</a>
      </Button>
    </div>
  );
}
