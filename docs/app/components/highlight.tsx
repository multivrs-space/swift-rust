import type { ReactNode } from "react";

const SCRIPT =
  /(\/\/.*|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(?<=(?<!\w)<|<\/)([A-Za-z][\w.]*)|\b(import|export|from|default|function|return|const|let|var|type|interface|extends|new|await|async|if|else|for|of|in|throw|try|catch|as|typeof)\b(?!=)/g;
const SHELL = /(#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g;
const NAMES = ["tok-comment", "tok-string", "tok-tag", "tok-keyword"];
const SHELL_LANGS = new Set(["bash", "sh", "dockerfile", "ini", "env", "yaml"]);

function line(text: string, rule: RegExp): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(rule)) {
    out.push(text.slice(last, match.index));
    out.push(
      <span
        key={match.index}
        className={NAMES[match.slice(1).findIndex((part) => part !== undefined)]}
      >
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  out.push(text.slice(last));
  return out;
}

/** A block of code with its file name above it. */
export function Code({ code, lang, file }: { code: string; lang: string; file?: string }) {
  const rule = lang === "text" ? null : SHELL_LANGS.has(lang) ? SHELL : SCRIPT;
  return (
    <figure className="code">
      {file && <figcaption>{file}</figcaption>}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: lets the keyboard scroll long lines */}
      <pre tabIndex={0}>
        <code>
          {code.split("\n").map((text, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: lines never move
            <span key={index}>
              {rule ? line(text, rule) : text}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
