"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Example() {
  return (
    <Tabs defaultValue="card" className="w-full max-w-sm">
      <TabsList aria-label="Payment method">
        <TabsTrigger value="card">Card</TabsTrigger>
        <TabsTrigger value="bank">Bank transfer</TabsTrigger>
      </TabsList>
      <TabsContent value="card" className="text-sm">
        Pay now. Your order ships today.
      </TabsContent>
      <TabsContent value="bank" className="text-sm">
        Your order ships when the money arrives.
      </TabsContent>
    </Tabs>
  );
}
