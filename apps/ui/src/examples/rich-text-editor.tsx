import { RichTextEditor } from "@/components/ui/rich-text-editor";

export default function Example() {
  return (
    <RichTextEditor
      aria-label="Post"
      placeholder="Tell people what's new"
      defaultValue="<h2>Late opening</h2><p>From <strong>1 June</strong> we stay open until nine on Fridays.</p><ul><li>Live music from seven</li><li>Food until eight</li></ul>"
      className="max-w-xl"
    />
  );
}
