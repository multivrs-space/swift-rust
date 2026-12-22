"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  onSelect?: () => void;
  shortcut?: string;
}

export interface CommandProps {
  items: CommandItem[];
  onSelect?: (item: CommandItem) => void;
  /** Names the list, for example "Commands". */
  label?: string;
  placeholder?: string;
  emptyText?: string;
  className?: string;
}

export function Command({
  items,
  onSelect,
  label = "Commands",
  placeholder = "Type a command…",
  emptyText = "No results",
  className,
}: CommandProps) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const id = React.useId();

  const matches = items.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const groups = [...new Set(matches.map((item) => item.group))];
  const ordered = groups.flatMap((group) => matches.filter((item) => item.group === group));

  React.useEffect(() => {
    const list = listRef.current;
    const option = list?.querySelectorAll<HTMLElement>("[role=option]")[active];
    if (!list || !option) return;
    const top = option.offsetTop - list.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top + option.offsetHeight - list.clientHeight;
    }
  }, [active]);

  const choose = (item: CommandItem | undefined) => {
    if (!item) return;
    item.onSelect?.();
    onSelect?.(item);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = ordered.length - 1;
    if (event.key === "ArrowDown") setActive((index) => (index >= last ? 0 : index + 1));
    else if (event.key === "ArrowUp") setActive((index) => (index <= 0 ? last : index - 1));
    else if (event.key === "Enter") choose(ordered[active]);
    else return;
    event.preventDefault();
  };

  return (
    <div
      className={cn(
        "ui-pop overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg",
        className,
      )}
    >
      <input
        role="combobox"
        aria-expanded
        aria-controls={`${id}list`}
        aria-activedescendant={ordered[active] ? `${id}item-${active}` : undefined}
        aria-label={placeholder}
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="w-full border-b border-border bg-transparent px-4 py-3 text-sm outline-hidden placeholder:text-muted-foreground"
      />
      <div
        ref={listRef}
        id={`${id}list`}
        role="listbox"
        tabIndex={-1}
        aria-label={label}
        className="max-h-72 overflow-y-auto p-1.5"
      >
        {ordered.map((item, index) => (
          <React.Fragment key={item.id}>
            {item.group && item.group !== ordered[index - 1]?.group && (
              <div className="px-2.5 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                {item.group}
              </div>
            )}
            <button
              id={`${id}item-${index}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={index === active}
              onMouseMove={() => setActive(index)}
              onClick={() => choose(item)}
              className={cn(
                "ui-row flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm",
                index === active && "ui-on bg-muted",
              )}
            >
              {item.label}
              {item.shortcut ? (
                <kbd className="font-mono text-xs text-muted-foreground">{item.shortcut}</kbd>
              ) : null}
            </button>
          </React.Fragment>
        ))}
      </div>
      {ordered.length === 0 && (
        <p role="status" className="px-3 pb-6 pt-4 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      )}
    </div>
  );
}
