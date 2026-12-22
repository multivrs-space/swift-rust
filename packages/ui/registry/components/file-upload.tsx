"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface FileUploadProps {
  multiple?: boolean;
  /** File types to allow, as in `<input accept>`. */
  accept?: string;
  /** Largest allowed file, in bytes. */
  maxSize?: number;
  /** Called with every chosen file when files are added or removed. */
  onFiles?: (files: File[]) => void;
  /** Upload progress from 0 to 100, by file name. A bar shows only for files listed here. */
  progress?: Record<string, number>;
  className?: string;
}

function isAccepted(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((entry) => {
    const type = entry.trim().toLowerCase();
    if (type.startsWith(".")) return file.name.toLowerCase().endsWith(type);
    if (type.endsWith("/*")) return file.type.startsWith(type.slice(0, -1));
    return file.type === type;
  });
}

export function FileUpload({
  multiple = true,
  accept,
  maxSize,
  onFiles,
  progress,
  className,
}: FileUploadProps) {
  const [dragging, setDragging] = React.useState(false);
  const [files, setFiles] = React.useState<File[]>([]);
  const [error, setError] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const update = (next: File[]) => {
    setFiles(next);
    onFiles?.(next);
  };

  const add = (list: FileList | null) => {
    if (!list?.length) return;
    const chosen = Array.from(list);
    const allowed = chosen.filter(
      (file) => isAccepted(file, accept) && (!maxSize || file.size <= maxSize),
    );
    const refused = chosen.filter((file) => !allowed.includes(file));
    setError(
      refused.length > 0
        ? `Not added: ${refused.map((file) => file.name).join(", ")}. Check the type${maxSize ? ` and keep it under ${formatSize(maxSize)}` : ""}.`
        : "",
    );
    if (allowed.length > 0) update(multiple ? [...files, ...allowed] : allowed.slice(0, 1));
  };

  return (
    <div className={cn("flex w-full max-w-md flex-col gap-3", className)}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          "ui-field flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50",
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-input hover:bg-muted/50",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-7 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden
        >
          <path d="M12 16V4M7 9l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" strokeLinecap="round" />
        </svg>
        <span className="text-sm font-medium">Drop files here, or choose files</span>
        <span className="text-xs text-muted-foreground">
          {accept ?? "Any type"}
          {maxSize ? `, up to ${formatSize(maxSize)}` : ""}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((f, index) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: the same file can be added twice
              key={`${f.name}-${index}`}
              className="ui-card flex items-center gap-3 rounded-lg border border-border bg-card p-2.5"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{f.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatSize(f.size)}
                  </span>
                </div>
                {progress?.[f.name] !== undefined && (
                  <div
                    role="progressbar"
                    aria-label={`Uploading ${f.name}`}
                    aria-valuenow={progress[f.name]}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="ui-track mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary"
                  >
                    <div
                      className="ui-fill h-full rounded-full bg-primary transition-[width]"
                      style={{ width: `${progress[f.name]}%` }}
                    />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => update(files.filter((_, at) => at !== index))}
                aria-label={`Remove ${f.name}`}
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
