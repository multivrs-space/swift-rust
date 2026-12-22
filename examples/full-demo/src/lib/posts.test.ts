import { expect, test } from "bun:test";
import { addPost, findPost, listPosts } from "./posts";

const draft = { title: "Hello, world!", summary: "", tag: "Notes", body: "One.\n\nTwo." };

test("lists the newest post first", () => {
  const dates = listPosts().map((post) => post.date);
  expect(dates).toEqual(dates.toSorted().reverse());
});

test("gives each post its own address", () => {
  expect(addPost(draft).slug).toBe("hello-world");
  expect(addPost(draft).slug).toBe("hello-world-2");
  expect(findPost("hello-world")?.body).toEqual(["One.", "Two."]);
});
