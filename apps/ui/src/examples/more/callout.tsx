import { Callout } from "@/components/ui/callout";

/** Tones: Choose the tone by what happens if someone ignores it. Most notes are fine with `default`. */
export function Tones() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Callout>You can change this later.</Callout>
      <Callout tone="success">This is what we recommend for new projects.</Callout>
      <Callout tone="warning">Restart the server after you edit this file.</Callout>
      <Callout tone="destructive">This deletes the database and its backups.</Callout>
    </div>
  );
}

/** With a title: Add your own heading when the note has more than one sentence. */
export function WithTitle() {
  return (
    <Callout tone="info" className="max-w-md">
      <p className="font-medium">Before you start</p>
      <p className="mt-1">
        You need the postcode and the meter number. Both are on the first page of your bill.
      </p>
    </Callout>
  );
}
