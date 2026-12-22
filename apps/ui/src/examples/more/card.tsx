"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Around a form: The title says what the form is for, and the footer holds the button that sends it. */
export function SignIn() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>Use your work email.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="card-email">Email</Label>
          <Input id="card-email" type="email" autoComplete="email" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="card-password">Password</Label>
          <Input id="card-password" type="password" autoComplete="current-password" />
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Sign in</Button>
      </CardFooter>
    </Card>
  );
}

/** With a picture: Let the image reach the edges by placing it outside `CardContent`, and hide what sticks out of the corners. */
export function WithImage() {
  return (
    <Card className="w-full max-w-xs overflow-hidden">
      <img src="/images/towers.jpg" alt="Two glass towers" className="h-36 w-full object-cover" />
      <CardHeader>
        <CardTitle>Walking tour</CardTitle>
        <CardDescription>Two hours, starts at the station</CardDescription>
      </CardHeader>
    </Card>
  );
}

/** A number to watch: `size="sm"` tightens the space, so several fit in a row. */
export function Numbers() {
  return (
    <div className="grid w-full max-w-lg gap-3 sm:grid-cols-2">
      <Card size="sm">
        <CardHeader>
          <CardDescription>Orders today</CardDescription>
          <CardTitle className="text-3xl tabular-nums">148</CardTitle>
        </CardHeader>
      </Card>
      <Card size="sm">
        <CardHeader>
          <CardDescription>Waiting to be packed</CardDescription>
          <CardTitle className="text-3xl tabular-nums">9</CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}

/** With an action in the corner: `CardAction` moves to the far side of a row. Use it for things about the card itself. */
export function WithAction() {
  return (
    <Card variant="outline" className="w-full max-w-sm">
      <CardHeader className="flex-row items-center">
        <CardTitle>Backups</CardTitle>
        <CardAction>
          <Button size="sm" variant="ghost">
            Turn off
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm">The last one finished at 03:12.</CardContent>
    </Card>
  );
}
