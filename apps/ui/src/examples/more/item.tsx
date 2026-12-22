"use client";

import { ChevronRight } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const PEOPLE = [
  { name: "Ada Obi", initials: "AO", role: "Owner" },
  { name: "Lin Kovač", initials: "LK", role: "Can edit" },
];

/** A list of people: Use a real list around them. Screen readers then say how many there are. */
export function People() {
  return (
    <ul className="grid w-full max-w-md gap-2">
      {PEOPLE.map((person) => (
        <li key={person.name}>
          <Item>
            <ItemMedia>
              <Avatar size="sm">
                <AvatarFallback aria-hidden>{person.initials}</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{person.name}</ItemTitle>
              <ItemDescription>{person.role}</ItemDescription>
            </ItemContent>
          </Item>
        </li>
      ))}
    </ul>
  );
}

/** A setting: The words go on the left and the switch on the right. */
export function Setting() {
  return (
    <Item className="w-full max-w-md">
      <ItemContent>
        <ItemTitle>
          <Label htmlFor="item-dark">Dark at night</Label>
        </ItemTitle>
        <ItemDescription>Follows the sunset where you are.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Switch id="item-dark" defaultChecked />
      </ItemActions>
    </Item>
  );
}

/** One big link: When a row has a single thing to do, make all of it a link. */
export function Linked() {
  return (
    <a href="/docs/components" className="block w-full max-w-md rounded-xl">
      <Item className="hover:bg-muted">
        <ItemContent>
          <ItemTitle>All components</ItemTitle>
          <ItemDescription>See everything you can add</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRight className="size-4" aria-hidden />
        </ItemActions>
      </Item>
    </a>
  );
}
