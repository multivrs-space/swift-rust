"use client";
import * as React from "react";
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

export type SheetSide = "left" | "right" | "top" | "bottom";

const SheetSideContext = React.createContext<SheetSide>("right");

const SIDES: Record<SheetSide, string> = {
  right:
    "inset-y-0 left-auto right-0 h-dvh max-h-none w-3/4 max-w-sm border-y-0 border-r-0 starting:open:translate-x-8",
  left: "inset-y-0 left-0 right-auto h-dvh max-h-none w-3/4 max-w-sm border-y-0 border-l-0 starting:open:-translate-x-8",
  top: "inset-x-0 bottom-auto top-0 max-h-[80dvh] w-full max-w-none border-x-0 border-t-0 starting:open:-translate-y-8",
  bottom:
    "inset-x-0 bottom-0 top-auto max-h-[80dvh] w-full max-w-none border-x-0 border-b-0 starting:open:translate-y-8",
};

export interface SheetProps extends ModalRootProps {
  /** The edge of the screen it slides in from. */
  side?: SheetSide;
}

export function Sheet({ side = "right", ...props }: SheetProps) {
  return (
    <SheetSideContext.Provider value={side}>
      <ModalRoot {...props} />
    </SheetSideContext.Provider>
  );
}

export function SheetTrigger(props: ModalButtonProps) {
  return <ModalTrigger {...props} />;
}

export function SheetContent({ className, ...props }: ModalPanelProps) {
  const side = React.useContext(SheetSideContext);
  return (
    <ModalPanel
      className={cn(
        "ui-shape m-0 flex-col gap-4 overflow-y-auto p-6 open:flex",
        SIDES[side],
        className,
      )}
      {...props}
    />
  );
}

export function SheetTitle(props: React.HTMLAttributes<HTMLHeadingElement>) {
  return <ModalTitle {...props} />;
}

export function SheetDescription(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <ModalDescription {...props} />;
}

export function SheetClose(props: ModalButtonProps) {
  return <ModalClose {...props} />;
}
