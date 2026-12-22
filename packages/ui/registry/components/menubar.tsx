"use client";
import * as React from "react";
import {
  MenuItem,
  type MenuItemProps,
  MenuPanel,
  MenuSeparator,
  MenuShortcut,
} from "@/components/ui/menu";
import { useDismiss } from "@/components/ui/use-dismiss";
import { cn } from "@/lib/utils";

const MenubarContext = React.createContext<{
  openId: string | null;
  setOpenId: (id: string | null) => void;
  current: string | null;
  setCurrent: (id: string) => void;
  close: () => void;
  id: string;
} | null>(null);

function firstMenu(children: React.ReactNode): string | null {
  for (const child of React.Children.toArray(children)) {
    if (React.isValidElement<{ value?: string }>(child) && child.props.value) {
      return child.props.value;
    }
  }
  return null;
}

export function Menubar({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [current, setCurrent] = React.useState(() => firstMenu(children));
  const ref = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const triggers = () =>
    Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-menubar-trigger]") ?? []);
  const close = () => {
    const value = openId;
    setOpenId(null);
    triggers()
      .find((trigger) => trigger.dataset.menubarTrigger === value)
      ?.focus();
  };
  useDismiss(ref, openId !== null, (byKeyboard) => (byKeyboard ? close() : setOpenId(null)));

  const move = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const list = triggers();
    const index = list.findIndex((trigger) => trigger.dataset.menubarTrigger === current);
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = list[(index + step + list.length) % list.length];
    const value = next?.dataset.menubarTrigger;
    if (!next || !value) return;
    event.preventDefault();
    setCurrent(value);
    if (openId) setOpenId(value);
    else next.focus();
  };

  return (
    <MenubarContext.Provider value={{ openId, setOpenId, current, setCurrent, close, id }}>
      <div
        ref={ref}
        role="menubar"
        tabIndex={-1}
        onKeyDown={move}
        className={cn(
          "ui-card flex w-fit items-center gap-0.5 rounded-lg border border-border bg-background p-1",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </MenubarContext.Provider>
  );
}

export function MenubarMenu({
  value,
  label,
  children,
}: {
  value: string;
  label: string;
  children: React.ReactNode;
}) {
  const context = React.useContext(MenubarContext);
  if (!context) throw new Error("MenubarMenu must be used inside <Menubar>");
  const { openId, setOpenId, current, setCurrent, close, id } = context;
  const open = openId === value;
  const show = () => {
    setCurrent(value);
    setOpenId(value);
  };
  return (
    <div className="relative">
      <button
        type="button"
        role="menuitem"
        id={`${id}${value}`}
        data-menubar-trigger={value}
        aria-haspopup="menu"
        aria-expanded={open}
        tabIndex={current === value ? 0 : -1}
        onClick={() => (open ? setOpenId(null) : show())}
        onFocus={() => setCurrent(value)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          show();
        }}
        onMouseEnter={() => openId && show()}
        className={cn(
          "ui-row rounded-md px-3 py-1 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
          open && "ui-on bg-muted",
        )}
      >
        {label}
      </button>
      {open && (
        <MenuPanel
          onClose={close}
          aria-labelledby={`${id}${value}`}
          className="absolute left-0 top-full mt-1.5"
        >
          {children}
        </MenuPanel>
      )}
    </div>
  );
}

export function MenubarItem(props: MenuItemProps) {
  return <MenuItem {...props} />;
}

export function MenubarSeparator(props: React.HTMLAttributes<HTMLHRElement>) {
  return <MenuSeparator {...props} />;
}

export function MenubarShortcut(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <MenuShortcut {...props} />;
}
