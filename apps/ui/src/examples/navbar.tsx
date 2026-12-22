"use client";

import { useState } from "react";
import { LinkButton } from "@/components/ui/link-button";
import { Navbar, type NavbarLayout } from "@/components/ui/navbar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const LAYOUTS: NavbarLayout[] = ["bar", "centered", "floating", "segmented", "underline"];

const LINKS = [
  {
    label: "Rooms",
    href: "/rooms",
    items: [
      { label: "Harbour view", href: "/rooms/harbour", description: "Two people, with a balcony" },
      { label: "Garden", href: "/rooms/garden", description: "Quiet, on the ground floor" },
    ],
  },
  { label: "Restaurant", href: "/restaurant" },
  { label: "Getting here", href: "/directions" },
];

export default function Example() {
  const [layout, setLayout] = useState<NavbarLayout>("floating");
  return (
    <div className="flex w-full flex-col items-center gap-10">
      <Navbar
        layout={layout}
        current="/restaurant"
        links={LINKS}
        brand={<a href="/">Harbour House</a>}
        actions={
          <LinkButton href="/book" size="sm">
            Book
          </LinkButton>
        }
      />
      <ToggleGroup
        type="single"
        value={layout}
        onValueChange={(value) => value && setLayout(value as NavbarLayout)}
        aria-label="Layout"
        className="max-w-full flex-wrap justify-center"
      >
        {LAYOUTS.map((name) => (
          <ToggleGroupItem key={name} value={name} className="capitalize">
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
