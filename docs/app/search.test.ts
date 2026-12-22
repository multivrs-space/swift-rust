import { describe, expect, test } from "bun:test";
import { PAGES } from "./navigation";
import { searchFrameworkDocs } from "./search";

const first = (query: string) => searchFrameworkDocs(query)[0]?.href;

describe("documentation search", () => {
  test("finds pages by the words people use", () => {
    expect(first("login")).toBe("/docs/guides/auth");
    expect(first("open graph")).toBe("/docs/guides/metadata");
    expect(first("docker")).toBe("/docs/guides/single-binary-deploy");
    expect(first("typography gallery")).toBe("/fonts");
  });

  test("lists every page when nothing is typed", () => {
    expect(searchFrameworkDocs("")).toHaveLength(PAGES.length + 2);
  });

  test("finds nothing for nonsense", () => {
    expect(searchFrameworkDocs("zzzz")).toEqual([]);
  });
});
