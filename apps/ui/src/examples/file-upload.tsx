"use client";

import { FileUpload } from "@/components/ui/file-upload";

export default function Example() {
  return (
    <FileUpload
      accept="image/*,.pdf"
      maxSize={10 * 1024 * 1024}
      onFiles={(files) => console.log(files)}
    />
  );
}
