"use server";

const store: string[] = ["initial-item"];

export async function addItem(formData: FormData) {
  const name = String(formData.get("name") || "anonymous");
  store.push(name);
  return { success: true, count: store.length, item: name };
}

export async function rpcMultiply(a: number, b: number) {
  return { result: a * b };
}

const shared = globalThis as typeof globalThis & { __notes?: string[] };
shared.__notes ??= [];
const notes = shared.__notes;

export async function listNotes(): Promise<string[]> {
  return [...notes];
}

export async function saveNote(tag: string, form: FormData): Promise<void> {
  notes.push(`${tag}: ${form.get("text")} (${[...form.keys()].join(",")})`);
}

export async function clearNotes(): Promise<void> {
  notes.length = 0;
}
