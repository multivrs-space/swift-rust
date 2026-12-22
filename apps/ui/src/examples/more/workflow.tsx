"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Workflow, type WorkflowStatus } from "@/components/ui/workflow";

/** A step that failed: The steps after it are skipped. Give the failed one an `href` that opens its log. */
export function Failed() {
  return (
    <Workflow
      steps={[
        { id: "order", title: "Order placed", detail: "09:14", status: "done" },
        {
          id: "stock",
          title: "Reserve stock",
          detail: "2 loaves",
          status: "done",
          needs: ["order"],
        },
        {
          id: "card",
          title: "Charge card",
          detail: "Card expired",
          status: "failed",
          needs: ["order"],
          href: "#a-step-that-failed",
        },
        { id: "pack", title: "Pack", status: "skipped", needs: ["stock", "card"] },
        { id: "send", title: "Send", status: "skipped", needs: ["pack"] },
      ]}
    />
  );
}

const TURNS = [["mix"], ["proof", "oven"], ["bake"], ["cool"]];

/** Watch it run: Change the `status` of a step and the lines follow. Your own code decides when. */
export function Running() {
  const [turn, setTurn] = React.useState(-1);
  const running = turn >= 0 && turn < TURNS.length;

  React.useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setTurn(turn + 1), 1800);
    return () => clearTimeout(timer);
  }, [turn, running]);

  const statusOf = (id: string): WorkflowStatus => {
    const at = TURNS.findIndex((ids) => ids.includes(id));
    if (at < turn) return "done";
    return at === turn ? "running" : "waiting";
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <Workflow
        steps={[
          { id: "mix", title: "Mix", status: statusOf("mix") },
          { id: "proof", title: "Proof", status: statusOf("proof"), needs: ["mix"] },
          { id: "oven", title: "Heat oven", status: statusOf("oven"), needs: ["mix"] },
          { id: "bake", title: "Bake", status: statusOf("bake"), needs: ["proof", "oven"] },
          { id: "cool", title: "Cool", status: statusOf("cool"), needs: ["bake"] },
        ]}
      />
      <Button onClick={() => setTurn(0)} disabled={running}>
        {running ? "Baking" : turn < 0 ? "Start baking" : "Bake again"}
      </Button>
    </div>
  );
}
