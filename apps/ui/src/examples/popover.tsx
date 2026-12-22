"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Share</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Share this page">
        <p className="font-medium">Share this page</p>
        <Input readOnly aria-label="Link" value="https://example.com/p/42" className="mt-3" />
      </PopoverContent>
    </Popover>
  );
}
