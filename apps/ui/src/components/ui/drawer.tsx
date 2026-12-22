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

export function Drawer(props: ModalRootProps) {
  return <ModalRoot {...props} />;
}

export function DrawerTrigger(props: ModalButtonProps) {
  return <ModalTrigger {...props} />;
}

export function DrawerContent({ className, children, ...props }: ModalPanelProps) {
  return (
    <ModalPanel
      className={cn(
        "ui-shape inset-x-0 bottom-0 top-auto mx-auto mb-0 mt-auto max-h-[85dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-t-2xl border-b-0 p-6 open:flex starting:open:translate-y-12",
        className,
      )}
      {...props}
    >
      {children}
    </ModalPanel>
  );
}

export function DrawerClose(props: ModalButtonProps) {
  return <ModalClose {...props} />;
}

export function DrawerHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 text-left", className)} {...props} />;
}

export function DrawerFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-auto flex flex-col gap-2", className)} {...props} />;
}

export function DrawerTitle(props: React.HTMLAttributes<HTMLHeadingElement>) {
  return <ModalTitle {...props} />;
}

export function DrawerDescription(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <ModalDescription {...props} />;
}
