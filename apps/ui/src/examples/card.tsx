import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Example() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Renews on 1 March</CardDescription>
      </CardHeader>
      <CardContent>8 of 10 seats used.</CardContent>
      <CardFooter>
        <Button variant="outline" size="sm">
          Add seats
        </Button>
      </CardFooter>
    </Card>
  );
}
