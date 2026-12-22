"use bun";
import { clearNotes, listNotes, saveNote } from "../actions";

export default async function NotesPage() {
  const notes = await listNotes();
  return (
    <main>
      <ul>
        {notes.map((note) => (
          <li key={note} data-note>
            {note}
          </li>
        ))}
      </ul>
      <form action={saveNote.bind(null, "tagged")}>
        <input name="text" />
        <button type="submit">Save</button>
      </form>
      <form action={clearNotes}>
        <button type="submit">Clear</button>
      </form>
    </main>
  );
}
