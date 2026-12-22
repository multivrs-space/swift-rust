import { defineField, defineType } from "sanity";

export const docSection = defineType({
  name: "docSection",
  title: "Section",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "site",
      type: "string",
      options: {
        list: [
          { title: "Framework docs", value: "docs" },
          { title: "UI docs", value: "ui" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "chapter",
      type: "string",
      description: "The part of the docs this section is in, such as Learn or Guides.",
    }),
    defineField({
      name: "order",
      type: "number",
      description: "Lower numbers come first in the sidebar.",
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  orderings: [{ name: "sidebar", title: "Sidebar order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "chapter" } },
});
