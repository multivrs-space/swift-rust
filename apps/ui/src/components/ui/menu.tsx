"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The base for Dropdown Menu, Context Menu and Menubar. Arrow keys, Home and End
 * move between items, typing a letter jumps to the next item that starts with it,
 * and Enter or Space chooses.
 */

const MenuContext = React.createContext<(() => void) | null>(null);

export interface MenuPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Called after an item is chosen and when Tab leaves the menu. */
  onClose: () => void;
}

export function MenuPanel({ onClose, onKeyDown, className, children, ...props }: MenuPanelProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const items = () =>
    Array.from(
      ref.current?.querySelectorAll<HTMLElement>(
        "[role=menuitem]:not(:disabled):not([aria-disabled=true])",
      ) ?? [],
    );

  React.useEffect(() => {
    ref.current
      ?.querySelector<HTMLElement>("[role=menuitem]:not(:disabled):not([aria-disabled=true])")
      ?.focus();
  }, []);

  const move = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const list = items();
    const current = list.indexOf(document.activeElement as HTMLElement);
    let next: HTMLElement | undefined;
    if (event.key === "ArrowDown") next = list[(current + 1) % list.length];
    else if (event.key === "ArrowUp") next = list[(current - 1 + list.length) % list.length];
    else if (event.key === "Home") next = list[0];
    else if (event.key === "End") next = list[list.length - 1];
    else if (event.key === "Tab") return onClose();
    else if (event.key.length === 1 && event.key !== " ") {
      const letter = event.key.toLowerCase();
      next = [...list.slice(current + 1), ...list.slice(0, current + 1)].find((item) =>
        item.textContent?.trim().toLowerCase().startsWith(letter),
      );
    }
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  return (
    <MenuContext.Provider value={onClose}>
      <div
        ref={ref}
        role="menu"
        tabIndex={-1}
        onKeyDown={move}
        className={cn(
          "ui-pop z-50 min-w-[11rem] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </MenuContext.Provider>
  );
}

export interface MenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Use the child element, such as a link, as the item. */
  asChild?: boolean;
  /** Keep the menu open after this item is chosen. */
  keepOpen?: boolean;
}

export function MenuItem({
  asChild,
  keepOpen,
  className,
  onClick,
  children,
  ...props
}: MenuItemProps) {
  const close = React.useContext(MenuContext);
  const shared = {
    role: "menuitem",
    tabIndex: -1,
    className: cn(
      "ui-row flex w-full cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-hidden",
      "hover:bg-muted focus:bg-muted disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
      className,
    ),
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented && !keepOpen) close?.();
    },
  };
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<object>, { ...props, ...shared });
  }
  return (
    <button type="button" {...props} {...shared}>
      {children}
    </button>
  );
}

export function MenuSeparator({ className, ...props }: React.HTMLAttributes<HTMLHRElement>) {
  return <hr className={cn("-mx-1 my-1 border-border", className)} {...props} />;
}

export function MenuLabel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

export function MenuShortcut({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("ml-auto pl-4 text-xs text-muted-foreground", className)} {...props} />
  );
}
