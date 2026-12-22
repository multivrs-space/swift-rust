"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** With a count: Show how much is behind a tab, so nobody opens an empty one. */
export function WithCount() {
  return (
    <Tabs defaultValue="open" className="w-full max-w-sm">
      <TabsList aria-label="Tickets">
        <TabsTrigger value="open">
          Open{" "}
          <Badge size="sm" className="ml-1.5">
            3
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="closed">Closed</TabsTrigger>
      </TabsList>
      <TabsContent value="open" className="text-sm">
        The oldest one has waited for two days.
      </TabsContent>
      <TabsContent value="closed" className="text-sm">
        You closed 41 this month.
      </TabsContent>
    </Tabs>
  );
}

/** Change tab from your code: Keep `value` in state, and any button can open a tab. */
export function Controlled() {
  const [tab, setTab] = useState("details");
  return (
    <Tabs value={tab} onValueChange={setTab} className="w-full max-w-sm">
      <TabsList aria-label="Booking">
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="payment">Payment</TabsTrigger>
      </TabsList>
      <TabsContent value="details" className="grid justify-items-start gap-3 text-sm">
        Two adults, 18 to 20 June.
        <Button size="sm" onClick={() => setTab("payment")}>
          Go to payment
        </Button>
      </TabsContent>
      <TabsContent value="payment" className="text-sm">
        €280, due when you arrive.
      </TabsContent>
    </Tabs>
  );
}

/** With a form in each: Every panel stays in place while someone moves around, so its heading and buttons should say what it is about. */
export function Settings() {
  return (
    <Tabs defaultValue="profile" className="w-full max-w-sm">
      <TabsList aria-label="Settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="news">News</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">
        <div className="mt-4 grid gap-2">
          <Label htmlFor="tabs-name">Name</Label>
          <Input id="tabs-name" defaultValue="Ada Obi" />
        </div>
      </TabsContent>
      <TabsContent value="news">
        <label className="mt-4 flex items-center gap-2 text-sm">
          <Switch defaultChecked /> A letter each month
        </label>
      </TabsContent>
    </Tabs>
  );
}
