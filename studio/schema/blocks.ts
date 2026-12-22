import { defineArrayMember, defineField, defineType } from "sanity";

const codeFile = defineType({
  name: "codeFile",
  title: "Code",
  type: "object",
  fields: [
    defineField({
      name: "path",
      title: "File or label",
      type: "string",
      description: "Where the code goes, such as app/about/page.tsx, or a label such as terminal.",
    }),
    defineField({
      name: "language",
      type: "string",
      options: { list: ["tsx", "ts", "jsx", "js", "css", "json", "bash", "html", "dockerfile", "ini", "text"] },
      initialValue: "tsx",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "code",
      type: "text",
      rows: 12,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "address",
      type: "string",
      description: "The address this file makes, such as /about.",
    }),
  ],
  preview: { select: { title: "path", subtitle: "code" } },
});

const callout = defineType({
  name: "callout",
  title: "Note",
  type: "object",
  fields: [
    defineField({
      name: "tone",
      type: "string",
      options: { list: ["info", "warning"] },
      initialValue: "info",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "text", type: "text", rows: 3, description: "Use `backticks` for code.", validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "text", subtitle: "tone" } },
});

const tableRow = defineType({
  name: "docTableRow",
  title: "Row",
  type: "object",
  fields: [
    defineField({
      name: "cells",
      type: "array",
      description: "The first row is the heading. Use `backticks` for code and [text](address) for links.",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: { select: { title: "cells.0", subtitle: "cells.1" } },
});

const docTable = defineType({
  name: "docTable",
  title: "Table",
  type: "object",
  fields: [
    defineField({
      name: "rows",
      type: "array",
      of: [defineArrayMember({ type: "docTableRow" })],
      validation: (rule) => rule.required().min(2),
    }),
  ],
});

const linkCards = defineType({
  name: "linkCards",
  title: "Links to pages",
  type: "object",
  fields: [
    defineField({
      name: "pages",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "docPage" }] })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
});

export const blocks = [codeFile, callout, tableRow, docTable, linkCards];
