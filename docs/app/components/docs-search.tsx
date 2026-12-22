"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchFrameworkDocs } from "../search";

function navigateToActiveResult() {
  const activeResult = document.querySelector<HTMLAnchorElement>(
    '[role="option"][aria-selected="true"]',
  );
  activeResult?.click();
}

export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const results = useMemo(() => searchFrameworkDocs(query).slice(0, 12), [query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: keep the chosen result in view
  useEffect(() => {
    document
      .querySelector('[role="option"][aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  return (
    <>
      <button
        type="button"
        className="docs-search-trigger"
        onClick={() => setOpen(true)}
        aria-label="Search documentation"
      >
        <SearchIcon />
        <span>Search</span>
        <kbd>⌘K</kbd>
      </button>

      {open && (
        <dialog
          ref={dialogRef}
          className="docs-search-overlay"
          aria-label="Search documentation"
          onCancel={(event) => {
            event.preventDefault();
            close();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <div className="docs-search-dialog">
            <div className="docs-search-input-row">
              <SearchIcon />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveIndex((index) => Math.min(index + 1, results.length - 1));
                  }
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIndex((index) => Math.max(index - 1, 0));
                  }
                  if (event.key === "Enter") {
                    event.preventDefault();
                    navigateToActiveResult();
                  }
                }}
                placeholder="What do you want to do?"
              />
              <button type="button" className="docs-search-escape" onClick={close}>
                Close
              </button>
            </div>

            <div className="docs-search-results" role="listbox">
              {results.length ? (
                results.map((result, index) => (
                  <a
                    key={result.href}
                    href={result.href}
                    role="option"
                    aria-selected={index === activeIndex}
                    className={index === activeIndex ? "is-active" : ""}
                    onMouseEnter={() => setActiveIndex(index)}
                  >
                    <span className="docs-search-copy">
                      <strong>{result.title}</strong>
                      <small>{result.description}</small>
                    </span>
                    <span className="docs-search-section">{result.section}</span>
                  </a>
                ))
              ) : (
                <div className="docs-search-empty">
                  Nothing matches “{query}”. Try a simpler word.
                </div>
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <title>Search</title>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}
