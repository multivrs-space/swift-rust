import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./project";
import { schemaTypes } from "./schema";

export default defineConfig({
  title: "swift-rust docs",
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
