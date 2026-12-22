import { Heading, Prose, Text } from "@/components/ui/typography";

/** Headings: `level` is the tag, and `size` is how big it looks. Choose the level by the outline of the page, and never to change the size. */
export function Headings() {
  return (
    <div className="grid gap-4">
      <Heading level={1}>Level 1</Heading>
      <Heading level={2}>Level 2</Heading>
      <Heading level={3}>Level 3</Heading>
      <Heading level={2} size={4}>
        Level 2, at size 4
      </Heading>
    </div>
  );
}

/** Kinds of text: One for each job. Most of a page is `body`. */
export function Texts() {
  return (
    <div className="grid max-w-md gap-3">
      <Text variant="lead">Lead, to open an article.</Text>
      <Text>Body, for everything people read.</Text>
      <Text variant="muted">Muted, for what they may skip.</Text>
      <Text variant="small">Small, for captions.</Text>
    </div>
  );
}

/** A whole article: Put plain HTML inside `Prose`, and it styles every tag. This is the one to use for text from Markdown or a CMS. */
export function Article() {
  return (
    <Prose className="max-w-md">
      <h2>Repotting</h2>
      <p>
        Do it in spring, and go up <strong>one size only</strong>.
      </p>
      <ol>
        <li>Loosen the roots.</li>
        <li>Fill the gaps with fresh soil.</li>
        <li>Water once, then wait a week.</li>
      </ol>
    </Prose>
  );
}
