"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Several open at once: With `type="multiple"`, opening one section leaves the others as they are. Use it when people compare sections, and pass a list to `defaultValue`. */
export function Multiple() {
  return (
    <Accordion type="multiple" defaultValue={["size", "care"]} className="w-full max-w-md">
      <AccordionItem value="size">
        <AccordionTrigger>Size</AccordionTrigger>
        <AccordionContent>40 × 30 × 12 cm. Fits a 15-inch laptop.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="care">
        <AccordionTrigger>Care</AccordionTrigger>
        <AccordionContent>Wipe with a damp cloth. Don't machine wash.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** One big surface: The `secondary` variant fills the whole accordion, so it reads as one block on a busy page. */
export function Filled() {
  return (
    <Accordion variant="secondary" size="lg" className="w-full max-w-md">
      <AccordionItem value="book">
        <AccordionTrigger>How do I book a room?</AccordionTrigger>
        <AccordionContent>Choose your dates, then pay a deposit of €50.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="cancel">
        <AccordionTrigger>Can I cancel?</AccordionTrigger>
        <AccordionContent>Yes, for free until two days before you arrive.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** A section that can't open: `disabled` keeps a heading visible but shut. Say why next to it, so nobody wonders whether it is broken. */
export function Locked() {
  return (
    <Accordion className="w-full max-w-md">
      <AccordionItem value="members">
        <AccordionTrigger>Members</AccordionTrigger>
        <AccordionContent>Eight people can see this project.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="audit" disabled>
        <AccordionTrigger disabled>
          <span className="flex items-center gap-2">
            Activity log <Badge variant="outline">Team plan</Badge>
          </span>
        </AccordionTrigger>
        <AccordionContent>Every change in the last 90 days.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** Lines around each one: The `outline` variant puts a border around the sections. It suits a page without cards. */
export function Outlined() {
  return (
    <Accordion variant="outline" className="w-full max-w-md">
      <AccordionItem value="wifi">
        <AccordionTrigger>Is there wifi?</AccordionTrigger>
        <AccordionContent>Yes, in every room. The password is on your key card.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="pets">
        <AccordionTrigger>Can I bring my dog?</AccordionTrigger>
        <AccordionContent>Small dogs are welcome in the garden rooms.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** Inside a card: Put it in a `Card` when the questions belong to one thing, and use `ghost` so there aren't two frames. */
export function InCard() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>About your ticket</CardTitle>
        <CardDescription>What people ask us most.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion variant="ghost">
          <AccordionItem value="change">
            <AccordionTrigger>Can I change the date?</AccordionTrigger>
            <AccordionContent>Yes, until the evening before.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="late">
            <AccordionTrigger>What if I am late?</AccordionTrigger>
            <AccordionContent>Your ticket works for the next boat too.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
