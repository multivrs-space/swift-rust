import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Example() {
  return (
    <Alert variant="warning" className="max-w-md">
      <AlertTitle>Your card expires this month</AlertTitle>
      <AlertDescription>Add a new one to keep your plan running.</AlertDescription>
    </Alert>
  );
}
