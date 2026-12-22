"use client";
import * as React from "react";
import { Toaster, toast } from "@/components/ui/sonner";

export type ToastTone = "default" | "success" | "error";

const ToastContext = React.createContext<{
  push: (message: string, tone?: ToastTone) => void;
} | null>(null);

/** Hook-based access to the same toasts as `sonner`. Put it once around your app. */
export function ToastProvider({
  duration,
  children,
}: {
  duration?: number;
  children: React.ReactNode;
}) {
  const push = React.useCallback(
    (message: string, tone: ToastTone = "default") => toast(message, { tone }),
    [],
  );
  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <Toaster duration={duration} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}
