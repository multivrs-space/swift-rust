import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** One for each meaning: The variant sets the colour. Colour alone doesn't tell everyone what happened, so the title has to say it too. */
export function Meanings() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert variant="success">
        <AlertTitle>Payment received</AlertTitle>
      </Alert>
      <Alert variant="info">
        <AlertTitle>We're moving your files. You can keep working.</AlertTitle>
      </Alert>
      <Alert variant="destructive">
        <AlertTitle>We couldn't save your changes</AlertTitle>
        <AlertDescription>Check your connection. We'll try again in a moment.</AlertDescription>
      </Alert>
    </div>
  );
}

/** With a way to fix it: Put the next step in `AlertAction`. One button is enough, named after what it does. */
export function WithAction() {
  return (
    <Alert className="max-w-md">
      <AlertTitle>A new version is ready</AlertTitle>
      <AlertDescription>Your draft is saved.</AlertDescription>
      <AlertAction>
        <Button size="sm">Reload</Button>
      </AlertAction>
    </Alert>
  );
}

/** Small: Use `size="sm"` inside a card or a form, where a full alert would shout. */
export function Small() {
  return (
    <Alert size="sm" variant="secondary" className="max-w-xs">
      <AlertTitle>Two people are editing this page</AlertTitle>
    </Alert>
  );
}
