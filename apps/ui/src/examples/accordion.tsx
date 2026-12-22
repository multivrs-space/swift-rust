"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Example() {
  return (
    <Accordion defaultValue="returns" className="w-full max-w-md">
      <AccordionItem value="delivery">
        <AccordionTrigger>When will my order arrive?</AccordionTrigger>
        <AccordionContent>Within three working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I send something back?</AccordionTrigger>
        <AccordionContent>Yes, within 30 days. Return postage is free.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
