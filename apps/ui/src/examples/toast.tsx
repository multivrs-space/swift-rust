"use client";

import { Button } from "@/components/ui/button";
import { ToastProvider, useToast } from "@/components/ui/toast";

function CopyLink() {
  const { push } = useToast();
  return <Button onClick={() => push("Link copied", "success")}>Copy link</Button>;
}

export default function Example() {
  return (
    <ToastProvider>
      <CopyLink />
    </ToastProvider>
  );
}
