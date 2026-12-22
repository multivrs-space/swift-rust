import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function Example() {
  return (
    <Button disabled>
      <Spinner size="sm" className="text-current" aria-label="Saving" />
      Saving
    </Button>
  );
}
