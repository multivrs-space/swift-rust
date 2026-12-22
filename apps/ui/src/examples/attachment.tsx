import { Attachment } from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";

export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Attachment
        name="Quarterly report.pdf"
        detail="2.4 MB"
        actions={
          <Button variant="ghost" size="icon-xs" aria-label="Remove Quarterly report.pdf">
            ×
          </Button>
        }
      />
      <Attachment name="towers.jpg" preview="/images/towers.jpg" status="uploading" progress={64} />
      <Attachment
        name="notes.txt"
        status="failed"
        error="Too large. The limit is 10 MB."
        actions={
          <Button variant="outline" size="xs">
            Retry
          </Button>
        }
      />
    </div>
  );
}
