import { Badge } from "@/components/ui/badge";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>New</Badge>
      <Badge variant="success">Paid</Badge>
      <Badge variant="warning">Due soon</Badge>
      <Badge variant="outline">Draft</Badge>
    </div>
  );
}
