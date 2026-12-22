import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";

function Scene({ children }: { children: ReactNode }) {
  return <Card className="grid w-full max-w-80 gap-4 p-5">{children}</Card>;
}

function Plan() {
  return (
    <Scene>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold">Team plan</p>
          <p className="text-sm text-muted-foreground">12 of 20 seats used</p>
        </div>
        <Badge>Active</Badge>
      </div>
      <Progress value={60} />
      <div className="flex gap-3">
        <Button className="flex-1">Add seats</Button>
        <Button variant="outline">Manage</Button>
      </div>
    </Scene>
  );
}

function Invite() {
  return (
    <Scene>
      <p className="font-semibold">Invite someone</p>
      <Input type="email" placeholder="name@company.com" aria-label="Email" />
      <div className="flex items-center justify-between text-sm">
        Can edit
        <Switch defaultChecked aria-label="Can edit" />
      </div>
      <Button>Send invite</Button>
    </Scene>
  );
}

function Song() {
  return (
    <Scene>
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarFallback>NT</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold">Night Train</p>
          <p className="text-sm text-muted-foreground">The Slow Hours</p>
        </div>
      </div>
      <Progress value={38} />
      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" size="sm">
          Back
        </Button>
        <Button className="flex-1">Play</Button>
        <Button variant="outline" size="sm">
          Next
        </Button>
      </div>
    </Scene>
  );
}

function Shortcut() {
  return (
    <Scene>
      <p className="font-semibold">Delete 3 files?</p>
      <p className="text-sm text-muted-foreground">
        They stay in the bin for 30 days. Press <Kbd>⌘</Kbd> <Kbd>Z</Kbd> to undo.
      </p>
      <div className="flex justify-end gap-3">
        <Button variant="outline">Keep</Button>
        <Button variant="destructive">Delete</Button>
      </div>
    </Scene>
  );
}

export const SCENES = [Plan, Song, Invite, Shortcut];
