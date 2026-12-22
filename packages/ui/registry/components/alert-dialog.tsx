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

export function AlertDialog(props: ModalRootProps) {
  return <ModalRoot {...props} />;
}

export function AlertDialogTrigger(props: ModalButtonProps) {
  return <ModalTrigger {...props} />;
}

export function AlertDialogContent({
  className,
  ...props
}: Omit<ModalPanelProps, "closeOnOutsidePress">) {
  return (
    <ModalPanel
      role="alertdialog"
      closeOnOutsidePress={false}
      className={cn(
        "m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md gap-4 overflow-y-auto rounded-xl p-6 open:grid starting:open:scale-[0.98]",
        className,
      )}
      {...props}
    />
  );
}

export function AlertDialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-2 text-left", className)} {...props} />;
}

export function AlertDialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-wrap justify-end gap-2 pt-2", className)} {...props} />;
}

export function AlertDialogTitle(props: React.HTMLAttributes<HTMLHeadingElement>) {
  return <ModalTitle {...props} />;
}

export function AlertDialogDescription(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <ModalDescription {...props} />;
}

const BUTTON =
  "inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";

export function AlertDialogAction({ className, ...props }: ModalButtonProps) {
  return (
    <ModalClose
      className={cn(
        BUTTON,
        "ui-solid bg-primary text-primary-foreground hover:bg-primary/90",
        className,
      )}
      {...props}
    />
  );
}

export function AlertDialogCancel({ className, ...props }: ModalButtonProps) {
  return (
    <ModalClose
      className={cn(
        BUTTON,
        "ui-control border border-input bg-background hover:bg-secondary",
        className,
      )}
      {...props}
    />
  );
}
