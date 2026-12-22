import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty";

export default function Example() {
  return (
    <Empty className="max-w-md">
      <EmptyTitle>No invoices yet</EmptyTitle>
      <EmptyDescription>Your first one appears here after you send it.</EmptyDescription>
      <Button size="sm">Create an invoice</Button>
    </Empty>
  );
}
