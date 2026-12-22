"use bun";

import { useActionData } from "swift-rust/router";
import type action from "./action";

export const metadata = { title: "New post" };

export default function NewPostPage() {
  const result = useActionData<typeof action>();
  const values = result?.values;
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">New post</h1>
      {result?.error && (
        <p role="alert" className="mt-6 text-danger">
          {result.error}
        </p>
      )}
      <form method="post" className="mt-6 grid max-w-xl gap-5 text-sm">
        <label className="grid gap-1.5">
          Title
          <input name="title" defaultValue={values?.title} className="field" />
        </label>
        <label className="grid gap-1.5">
          Summary
          <input name="summary" defaultValue={values?.summary} className="field" />
        </label>
        <label className="grid gap-1.5">
          Tag
          <input name="tag" defaultValue={values?.tag} placeholder="Notes" className="field" />
        </label>
        <label className="grid gap-1.5">
          Post
          <textarea name="body" rows={8} defaultValue={values?.body} className="field" />
        </label>
        <button type="submit" className="button justify-self-start">
          Publish post
        </button>
      </form>
    </>
  );
}
