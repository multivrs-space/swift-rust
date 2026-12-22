import type { ReactNode } from "react";
import { Code } from "./highlight";

export interface Heading {
  id: string;
  title: string;
}

interface Row {
  text: ReactNode[];
  code: ReactNode[];
}

const CALLOUTS: Record<string, string> = {
  NOTE: "Good to know",
  TIP: "Tip",
  WARNING: "Watch out",
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/** The h2 headings of a page, for its table of contents and the search index. */
export function headingsOf(source: string): Heading[] {
  return source
    .replace(/^```[\s\S]*?^```/gm, "")
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => ({ id: slugify(line.slice(3)), title: line.slice(3).replaceAll("`", "") }));
}

/**
 * Turns a page's Markdown into sections. Each piece of text sits beside the
 * code that follows it, so the two can be read together.
 *
 * Besides ordinary Markdown it understands ```` ```tsx app/page.tsx ````
 * (a file name), ```` ```tree ```` (a folder with notes), ```` ```browser /url ````
 * (what a visitor sees) and `> [!NOTE]`, `> [!TIP]` and `> [!WARNING]`.
 */
export function Markdown({ source }: { source: string }) {
  const parts = source.replace(/\r\n/g, "\n").split(/^(?=## )/m);
  return joinFences(parts).map((part, index) => {
    const [first = "", ...rest] = part.split("\n");
    const title = first.startsWith("## ") ? first.slice(3) : null;
    const id = title ? slugify(title) : undefined;
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: sections never move
      <section key={index} className="section" aria-labelledby={id}>
        {title && (
          <h2 id={id}>
            <a href={`#${id}`}>{inline(title)}</a>
          </h2>
        )}
        <Rows source={title ? rest.join("\n") : part} />
      </section>
    );
  });
}

/** Puts a section back together when `## ` was a comment inside a code block. */
function joinFences(parts: string[]): string[] {
  const out: string[] = [];
  for (const part of parts) {
    const open = (out.at(-1)?.match(/^\s*```/gm)?.length ?? 0) % 2 === 1;
    if (open) out[out.length - 1] += part;
    else if (part.trim()) out.push(part);
  }
  return out;
}

function Rows({ source }: { source: string }) {
  const out: ReactNode[] = [];
  let row: Row = { text: [], code: [] };
  const flush = () => {
    if (row.text.length || row.code.length) out.push(<RowView key={out.length} row={row} />);
    row = { text: [], code: [] };
  };

  const lines = source.split("\n");
  let at = 0;
  const take = (test: (line: string) => boolean) => {
    const from = at;
    while (at < lines.length && test(lines[at] ?? "")) at++;
    return lines.slice(from, at);
  };
  const text = (node: ReactNode) => {
    if (row.code.length) flush();
    row.text.push(node);
  };

  while (at < lines.length) {
    const line = lines[at] ?? "";
    const key = at;
    if (!line.trim()) {
      at++;
    } else if (line.startsWith("```")) {
      const [lang = "", ...name] = line.slice(3).trim().split(" ");
      at++;
      const code = take((next) => !next.startsWith("```")).join("\n");
      at++;
      row.code.push(<Fence key={key} lang={lang || "text"} name={name.join(" ")} code={code} />);
    } else if (/^#{1,4} /.test(line)) {
      at++;
      const level = line.indexOf(" ");
      if (level === 1) continue;
      if (row.text.length) flush();
      const title = line.slice(level + 1);
      text(
        <h3 key={key} id={slugify(title)}>
          {inline(title)}
        </h3>,
      );
    } else if (line.startsWith("|")) {
      flush();
      out.push(<Table key={key} rows={take((next) => next.startsWith("|"))} />);
    } else if (line.startsWith(">")) {
      text(<Callout key={key} lines={take((next) => next.startsWith(">"))} />);
    } else if (/^[-*] /.test(line)) {
      const items = take((next) => /^[-*] /.test(next) || /^ {2,}\S/.test(next));
      text(<ul key={key}>{listItems(items, /^[-*] /)}</ul>);
    } else if (/^\d+\. /.test(line)) {
      flush();
      const steps = take(
        (next) => /^\d+\. /.test(next) || /^ {2,}/.test(next) || !next.trim(),
      ).join("\n");
      out.push(
        <ol key={key} className="steps">
          {steps
            .split(/^(?=\d+\. )/m)
            .filter((step) => step.trim())
            .map((step) => (
              <li key={step}>
                <Rows source={step.replace(/^\d+\. /, "").replace(/^ {3}/gm, "")} />
              </li>
            ))}
        </ol>,
      );
    } else {
      const words = take(
        (next) => Boolean(next.trim()) && !/^(```|#{1,4} |\||>|[-*] |\d+\. )/.test(next),
      );
      if (!words.length) words.push(lines[at++] ?? "");
      text(<p key={key}>{inline(words.join(" "))}</p>);
    }
  }
  flush();
  return out;
}

function RowView({ row }: { row: Row }) {
  return (
    <div className="row">
      <div className="row-text">{row.text}</div>
      {row.code.length > 0 && <div className="row-code">{row.code}</div>}
    </div>
  );
}

function listItems(lines: string[], marker: RegExp): ReactNode[] {
  const items: string[] = [];
  for (const line of lines) {
    if (marker.test(line)) items.push(line.replace(marker, ""));
    else items[items.length - 1] += ` ${line.trim()}`;
  }
  return items.map((item) => <li key={item}>{inline(item)}</li>);
}

function Fence({ lang, name, code }: { lang: string; name: string; code: string }) {
  if (lang === "browser") {
    return (
      <figure className="browser">
        <figcaption>
          <span aria-hidden />
          localhost:3210{name}
        </figcaption>
        <div>
          <Rows source={code} />
        </div>
      </figure>
    );
  }
  if (lang === "tree") {
    return (
      <ul className="tree">
        {code.split("\n").map((entry) => {
          const [path = "", note] = entry.split(/\s+# /);
          const depth = path.search(/\S/) / 2;
          return (
            <li key={entry} style={{ paddingLeft: `${depth * 1.25}rem` }}>
              <code className={path.endsWith("/") ? "is-folder" : undefined}>{path.trim()}</code>
              {note && <span>{inline(note)}</span>}
            </li>
          );
        })}
      </ul>
    );
  }
  return <Code code={code} lang={lang} file={name || undefined} />;
}

function Callout({ lines }: { lines: string[] }) {
  const text = lines.map((line) => line.replace(/^> ?/, "")).join("\n");
  const [, kind = "NOTE", body = text] = text.match(/^\[!(\w+)\]\s*([\s\S]*)$/) ?? [];
  return (
    <aside className="callout" data-kind={kind.toLowerCase()}>
      <strong>{CALLOUTS[kind] ?? CALLOUTS.NOTE}</strong>
      <p>{inline(body.replaceAll("\n", " "))}</p>
    </aside>
  );
}

function Table({ rows }: { rows: string[] }) {
  const [head = [], , ...body] = rows.map(cells);
  return (
    <div className="table">
      <table>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell}>{inline(cell)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, column) => (
                <td key={head[column]} data-label={head[column]?.replaceAll("`", "")}>
                  {inline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function cells(row: string): string[] {
  return row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll("\\|", "|"));
}

function inline(text: string): ReactNode {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, index) => {
    const key = `${index}${part}`;
    if (index % 2 === 0) return part;
    if (part.startsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={key}>{inline(part.slice(2, -2))}</strong>;
    const [, label = "", href = ""] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
    return (
      <a key={key} href={href}>
        {inline(label)}
      </a>
    );
  });
}
