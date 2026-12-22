"use client";

import { useState } from "react";
import { Attachment, AttachmentList } from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";

/** Open or download it: Give it an `href`, and the name becomes a link. */
export function Linked() {
  return (
    <Attachment
      className="w-full max-w-sm"
      name="towers.jpg"
      detail="1.2 MB"
      preview="/images/towers.jpg"
      href="/images/towers.jpg"
    />
  );
}

/** While it uploads: Set `status` and `progress` from your upload code. When it is done, change the status to `ready`. */
export function Uploading() {
  const [progress, setProgress] = useState(20);
  const done = progress >= 100;
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <Attachment
        className="w-full"
        name="interview.mp3"
        detail={done ? "18 MB" : undefined}
        status={done ? "ready" : "uploading"}
        progress={progress}
      />
      <Button size="sm" variant="outline" onClick={() => setProgress(done ? 20 : progress + 20)}>
        {done ? "Start again" : "Send more"}
      </Button>
    </div>
  );
}

/** A list you can edit: Put several in an `AttachmentList`. Name each button after its file, so that a screen reader doesn't say “Remove” three times. */
export function Removable() {
  const [files, setFiles] = useState(["contract.pdf", "floor-plan.png", "photos.zip"]);
  return (
    <AttachmentList className="w-full max-w-sm">
      {files.map((name) => (
        <Attachment
          key={name}
          name={name}
          actions={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Remove ${name}`}
              onClick={() => setFiles(files.filter((file) => file !== name))}
            >
              ×
            </Button>
          }
        />
      ))}
    </AttachmentList>
  );
}
