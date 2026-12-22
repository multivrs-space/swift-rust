"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

/** Only the tools you need: Pass your own groups to `tools`. A comment box rarely needs headings, and fewer buttons are easier to scan. */
export function FewerTools() {
  return (
    <RichTextEditor
      aria-label="Comment"
      placeholder="Add a comment"
      tools={[["bold", "italic", "link"], ["bullets"]]}
      contentClassName="min-h-20"
      className="max-w-md"
    />
  );
}

/** See what you get: `onValueChange` gives you clean HTML and the words alone. Save the HTML, and use the words for a preview or a search. */
export function ShowHtml() {
  const [html, setHtml] = useState("");
  const [text, setText] = useState("");
  return (
    <div className="grid w-full max-w-xl gap-3">
      <RichTextEditor
        aria-label="Note"
        placeholder="Type “- ” to start a list"
        onValueChange={(nextHtml, nextText) => {
          setHtml(nextHtml);
          setText(nextText);
        }}
      />
      <p className="text-sm text-muted-foreground">
        {text.split(/\s+/).filter(Boolean).length} words
      </p>
      <code className="block text-xs break-all">{html}</code>
    </div>
  );
}

/** In a form, with a limit: `name` sends the HTML along with the other fields. `limit` counts letters, not tags. It warns people and doesn't cut their text, so check the length again on the server. */
export function InForm() {
  const [sent, setSent] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(String(new FormData(event.currentTarget).get("bio")));
  };
  return (
    <form onSubmit={submit} className="grid w-full max-w-md gap-3">
      <Label id="editor-bio">About you</Label>
      <RichTextEditor name="bio" aria-labelledby="editor-bio" limit={120} />
      <Button type="submit" className="justify-self-start">
        Save
      </Button>
      {sent && <code className="text-xs break-all">{sent}</code>}
    </form>
  );
}
