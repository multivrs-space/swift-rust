"use client";

import { Check, LogOut, Settings } from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TEAM = ["AO", "LK", "SM", "JR", "TN", "BW"];

/** Without a picture: The fallback stays when there is no picture, or when it can't be loaded, as in the second one. Two letters fit best. */
export function Fallback() {
  return (
    <div className="flex items-center gap-3">
      <Avatar>
        <AvatarFallback>LK</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="/images/not-there.jpg" alt="Sam Moss" />
        <AvatarFallback>SM</AvatarFallback>
      </Avatar>
    </div>
  );
}

/** Sizes: Pick one of four. The letters inside scale with it. */
export function Sizes() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="xs">
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <Avatar size="sm">
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
    </div>
  );
}

/** Someone who is online: `AvatarBadge` puts a dot on the edge. Write what it means as well, for people who can't see the colour. */
export function Online() {
  return (
    <Avatar size="lg">
      <AvatarImage src="/images/portrait.jpg" alt="Ada Obi" />
      <AvatarFallback>AO</AvatarFallback>
      <AvatarBadge className="bg-emerald-500">
        <span className="sr-only">Online</span>
      </AvatarBadge>
    </Avatar>
  );
}

/** An icon on the edge: Put a small icon in the badge, such as a tick for an account you have checked. */
export function WithIcon() {
  return (
    <Avatar size="lg">
      <AvatarImage src="/images/portrait.jpg" alt="Ada Obi" />
      <AvatarFallback>AO</AvatarFallback>
      <AvatarBadge>
        <Check aria-hidden strokeWidth={3} />
        <span className="sr-only">Checked</span>
      </AvatarBadge>
    </Avatar>
  );
}

/** A group: `AvatarGroup` overlaps them, with a ring in the page's colour to keep them apart. */
export function Group() {
  return (
    <AvatarGroup>
      <Avatar>
        <AvatarImage src="/images/portrait.jpg" alt="Ada Obi" />
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>LK</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>SM</AvatarFallback>
      </Avatar>
    </AvatarGroup>
  );
}

/** Too many to show: Set `max`, and the group counts the ones it leaves out. */
export function GroupCount() {
  return (
    <AvatarGroup max={3}>
      {TEAM.map((initials) => (
        <Avatar key={initials}>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  );
}

/** Beside a name: The name is already written, so the picture gets an empty `alt`. Otherwise a screen reader says it twice. */
export function WithName() {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Avatar>
        <AvatarImage src="/images/portrait.jpg" alt="" />
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <div>
        <p className="font-medium">Ada Obi</p>
        <p className="text-muted-foreground">Joined in March</p>
      </div>
    </div>
  );
}

/** Opening a menu: Put the avatar in a button for the account menu. The button needs a label, because a picture doesn't say what pressing it does. */
export function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="Your account" className="rounded-full">
          <Avatar>
            <AvatarImage src="/images/portrait.jpg" alt="" />
            <AvatarFallback>AO</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Ada Obi</DropdownMenuLabel>
        <DropdownMenuItem>
          <Settings aria-hidden className="size-4" /> Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOut aria-hidden className="size-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Square: Any class changes the shape. The picture and the letters follow it. */
export function Square() {
  return (
    <Avatar size="lg" className="rounded-xl">
      <AvatarFallback>HB</AvatarFallback>
    </Avatar>
  );
}
