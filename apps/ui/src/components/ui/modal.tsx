"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The base for Dialog, Alert Dialog, Sheet and Drawer. It uses the browser's own
 * modal `<dialog>`, which keeps focus inside, makes the rest of the page inert,
 * closes on Escape and returns focus to the element that opened it.
 */

const ModalContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

function useModal(part: string) {
  const context = React.useContext(ModalContext);
  if (!context) throw new Error(`${part} must be used inside its root component`);
  return context;
}

export interface ModalRootProps {
  /** Controls whether it is open. Leave out to let the component keep track. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export function ModalRoot({
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  children,
}: ModalRootProps) {
  const [internal, setInternal] = React.useState(defaultOpen);
  const open = controlled ?? internal;
  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (controlled === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return <ModalContext.Provider value={{ open, setOpen }}>{children}</ModalContext.Provider>;
}

export interface ModalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Use the child element, such as a `<Button>`, instead of rendering a button. */
  asChild?: boolean;
}

function ModalButton({
  asChild,
  onClick,
  children,
  action,
  ...props
}: ModalButtonProps & { action: () => void }) {
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<React.ButtonHTMLAttributes<HTMLButtonElement>>;
    return React.cloneElement(child, {
      ...props,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        child.props.onClick?.(event);
        onClick?.(event);
        if (!event.defaultPrevented) action();
      },
    });
  }
  return (
    <button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) action();
      }}
    >
      {children}
    </button>
  );
}

export function ModalTrigger(props: ModalButtonProps) {
  const { open, setOpen } = useModal("The trigger");
  return (
    <ModalButton
      aria-haspopup="dialog"
      aria-expanded={open}
      {...props}
      action={() => setOpen(true)}
    />
  );
}

export function ModalClose(props: ModalButtonProps) {
  const { setOpen } = useModal("The close button");
  return <ModalButton {...props} action={() => setOpen(false)} />;
}

export interface ModalPanelProps extends React.DialogHTMLAttributes<HTMLDialogElement> {
  /** Close when someone presses outside the panel. */
  closeOnOutsidePress?: boolean;
}

export function ModalPanel({
  closeOnOutsidePress = true,
  className,
  children,
  ...props
}: ModalPanelProps) {
  const { open, setOpen } = useModal("The content");
  const ref = React.useRef<HTMLDialogElement>(null);
  const id = React.useId();
  const close = React.useRef(() => {});
  close.current = () => setOpen(false);

  React.useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    if (!open) {
      if (panel.open) panel.close();
      return;
    }
    const label = (selector: string, attribute: string) => {
      const element = panel.querySelector<HTMLElement>(selector);
      if (!element || panel.hasAttribute(attribute)) return;
      element.id ||= `${id}${attribute}`;
      panel.setAttribute(attribute, element.id);
    };
    label("[data-modal-title]", "aria-labelledby");
    label("[data-modal-description]", "aria-describedby");
    if (!panel.open) panel.showModal();

    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onCancel = (event: Event) => {
      if (event.target !== panel) return;
      event.preventDefault();
      close.current();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!closeOnOutsidePress || event.target !== panel) return;
      const box = panel.getBoundingClientRect();
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;
      if (!inside) close.current();
    };
    panel.addEventListener("cancel", onCancel);
    panel.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.documentElement.style.overflow = overflow;
      panel.removeEventListener("cancel", onCancel);
      panel.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, closeOnOutsidePress, id]);

  return (
    <dialog
      ref={ref}
      className={cn(
        "ui-pop fixed border border-border bg-background text-foreground shadow-xl",
        "backdrop:bg-black/50 backdrop:backdrop-blur-[2px]",
        "transition-[opacity,translate,scale] duration-200 ease-out starting:open:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {open ? children : null}
    </dialog>
  );
}

export function ModalTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      data-modal-title
      className={cn("text-lg font-semibold leading-snug tracking-tight", className)}
      {...props}
    />
  );
}

export function ModalDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-modal-description
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}
