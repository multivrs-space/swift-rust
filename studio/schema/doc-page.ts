import { defineArrayMember, defineField, defineType } from "sanity";

export const docPage = defineType({
  name: "docPage",
  title: "Page",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "navTitle",
      title: "Sidebar name",
      type: "string",
      description: "Only when the sidebar should say something shorter than the title.",
    }),
    defineField({
      name: "slug",
      title: "Address",
      type: "slug",
      description: "The path after /docs/, such as getting-started/installation.",
      validation: (rule) =>
        rule.required().custom((slug) =>
          !slug?.current || /^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(slug.current)
            ? true
            : "Use lowercase letters, numbers, hyphens and slashes.",
        ),
    }),
    defineField({
      name: "section",
      type: "reference",
      to: [{ type: "docSection" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "order",
      type: "number",
      description: "Lower numbers come first in the section.",
      validation: (rule) => rule.required().integer().min(0),
    }),
    defineField({
      name: "summary",
      type: "text",
      rows: 2,
      description: "Shown under the title, in search and in link previews.",
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: "badge",
      type: "string",
      options: { list: ["New", "Beta", "Deprecated"] },
    }),
    defineField({
      name: "sinceVersion",
      title: "Since version",
      type: "string",
      description: "The first version this works in, such as 1.14.0.",
    }),
    defineField({
      name: "body",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Text", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Smaller heading", value: "h3" },
          ],
          marks: {
            annotations: [
              defineArrayMember({
                name: "link",
                title: "Link",
                type: "object",
                fields: [
                  defineField({
                    name: "href",
                    title: "Address",
                    type: "url",
                    description: "A page here, such as /docs/guides/forms, or a full address.",
                    validation: (rule) =>
                      rule.required().uri({ allowRelative: true, scheme: ["http", "https", "mailto"] }),
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({ type: "codeFile" }),
        defineArrayMember({ type: "callout" }),
        defineArrayMember({ type: "docTable" }),
        defineArrayMember({ type: "linkCards" }),
      ],
    }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});
