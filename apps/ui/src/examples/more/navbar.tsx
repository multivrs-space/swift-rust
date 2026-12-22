"use client";

import { LinkButton } from "@/components/ui/link-button";
import { Navbar } from "@/components/ui/navbar";

const LINKS = [
  { label: "Menu", href: "/menu" },
  { label: "Events", href: "/events" },
  { label: "Find us", href: "/find-us" },
];

/** Name in the middle: `layout="centered"` puts the brand between the links and the actions. It suits a short name and few links. */
export function Centered() {
  return (
    <Navbar
      layout="centered"
      links={LINKS}
      current="/menu"
      brand={<a href="/">Alma</a>}
      actions={
        <LinkButton href="/book" size="sm" variant="outline">
          Book a table
        </LinkButton>
      }
    />
  );
}

/** A line under the current page: `layout="underline"` is the quietest one. `current` is the address of the open page. */
export function Underline() {
  return <Navbar layout="underline" links={LINKS} current="/events" brand={<a href="/">Alma</a>} />;
}

/** Menus with descriptions: Give a link its own `items` to turn it into a menu. One line about each page helps people choose. */
export function WithMenu() {
  return (
    <Navbar
      layout="segmented"
      brand={<a href="/">Alma</a>}
      links={[
        {
          label: "Eat",
          href: "/eat",
          items: [
            { label: "Lunch", href: "/eat/lunch", description: "Every day until 15:00" },
            { label: "Dinner", href: "/eat/dinner", description: "Four courses, from 18:00" },
          ],
        },
        { label: "Events", href: "/events" },
      ]}
    />
  );
}
