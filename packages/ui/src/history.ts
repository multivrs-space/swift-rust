import { createHash } from "node:crypto";

/** For each file, the fingerprint of every text it has shipped with and the first version that had it. */
export type History = Record<string, Record<string, string>>;

export const HISTORY_FILE = "history.json";

export function fingerprint(text: string): string {
  return createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex").slice(0, 16);
}
