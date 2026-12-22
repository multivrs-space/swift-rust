"use client";

import * as React from "react";
import { BankCard } from "@/components/ui/bank-card";
import { Button } from "@/components/ui/button";

/** Freeze it: `frozen` covers the card with frost and says so in words. */
export function Freeze() {
  const [frozen, setFrozen] = React.useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <BankCard
        bank="Travel"
        last4="7306"
        holder="Ada Okafor"
        expires="11/28"
        frozen={frozen}
        faceClassName="bg-indigo-800 text-indigo-50"
      />
      <Button variant="secondary" onClick={() => setFrozen(!frozen)}>
        {frozen ? "Unfreeze card" : "Freeze card"}
      </Button>
    </div>
  );
}

const CARDS = [
  { bank: "Everyday", last4: "0915", colour: "bg-orange-700 text-orange-50" },
  { bank: "Savings", last4: "5520", colour: "bg-stone-200 text-stone-900" },
  { bank: "Business", last4: "8847", colour: "bg-neutral-900 text-neutral-50" },
];

/** One pattern each: The last four digits draw the lines, so cards are easy to tell apart. Everything grows and shrinks with the width of the card. */
export function OnePatternEach() {
  return (
    <div className="grid w-full max-w-3xl gap-5 sm:grid-cols-3">
      {CARDS.map(({ colour, ...card }) => (
        <BankCard
          key={card.last4}
          {...card}
          holder="Ada Okafor"
          expires="08/29"
          faceClassName={colour}
        />
      ))}
    </div>
  );
}
