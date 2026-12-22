import { Heading, InlineCode, Quote, Text } from "@/components/ui/typography";

export default function Example() {
  return (
    <article className="flex max-w-lg flex-col gap-4">
      <Heading level={2}>Water first, then light</Heading>
      <Text variant="lead">Most house plants die of too much care.</Text>
      <Text>
        Push a finger into the soil. If it feels damp, leave it. <InlineCode>water()</InlineCode>{" "}
        can wait until Friday.
      </Text>
      <Quote>
        I water mine when I remember.
        <cite>Lin, owner of 40 plants</cite>
      </Quote>
    </article>
  );
}
