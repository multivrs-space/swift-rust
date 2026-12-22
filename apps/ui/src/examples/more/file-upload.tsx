"use client";

import { useState } from "react";
import { FileUpload } from "@/components/ui/file-upload";

/** Several at once: Add `multiple`, and keep what you are given in state. `accept` limits the kinds of file, and `maxSize` is in bytes. */
export function Several() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <div className="grid w-full max-w-md gap-3 text-sm">
      <FileUpload
        multiple
        accept="image/*"
        maxSize={5 * 1024 * 1024}
        onFiles={(files) => setNames(files.map((file) => file.name))}
      />
      <p className="text-muted-foreground">
        {names.length ? `Ready to send: ${names.join(", ")}` : "Photos up to 5 MB each"}
      </p>
    </div>
  );
}

/** Show how far along it is: Pass `progress` with a number from 0 to 100 for each file name. Update it as your upload reports back. */
export function WithProgress() {
  const [progress, setProgress] = useState<Record<string, number>>({});
  const upload = (files: File[]) => {
    for (const file of files) {
      let done = 0;
      const timer = setInterval(() => {
        done += 20;
        setProgress((before) => ({ ...before, [file.name]: done }));
        if (done === 100) clearInterval(timer);
      }, 400);
    }
  };
  return <FileUpload multiple onFiles={upload} progress={progress} />;
}
