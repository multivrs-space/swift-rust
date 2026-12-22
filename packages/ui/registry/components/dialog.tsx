"use client";
import type * as React from "react";
import {
  type ModalButtonProps,
  ModalClose,
  ModalDescription,
  ModalPanel,
  type ModalPanelProps,
  ModalRoot,
  type ModalRootProps,
  ModalTitle,
  ModalTrigger,
} from "@/components/ui/modal";
import { cn } from "@/lib/utils";

export function Dialog(props: ModalRootProps) {
  return <ModalRoot {...props} />;
}

export function DialogTrigger(props: ModalButtonProps) {
  return <ModalTrigger {...props} />;
}

export function DialogContent({ className, ...props }: ModalPanelProps) {
  return (
    <ModalPanel
      className={cn(
        "m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg gap-4 overflow-y-auto rounded-xl p-6 open:grid starting:open:scale-[0.98]",
        className,
      )}
      {...props}
    />
  );
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 text-left", className)} {...props} />;
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-wrap justify-end gap-2 pt-2", className)} {...props} />;
}

export function DialogTitle(props: React.HTMLAttributes<HTMLHeadingElement>) {
  return <ModalTitle {...props} />;
}

export function DialogDescription(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <ModalDescription {...props} />;
}

export function DialogClose(props: ModalButtonProps) {
  return <ModalClose {...props} />;
}
