export interface CodeToken {
  text: string;
  className?: string;
}

const TOKEN =
  /(\/\/.*|\/\*.*?\*\/|^\s*#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(?<=(?<!\w)<|<\/)([A-Za-z][\w.]*)|\b(import|export|from|default|function|return|const|let|var|type|interface|extends|implements|new|await|async|if|else|for|while|switch|case|break|class|public|private|readonly|as)\b(?!=)/g;

const STYLES = [
  "italic opacity-50",
  "text-orange-800 dark:text-orange-200",
  "font-semibold",
  "opacity-55",
];

/** Splits a line into the parts that get a colour and the parts between them. */
export function tokenizeLine(line: string): CodeToken[] {
  const out: CodeToken[] = [];
  let last = 0;
  for (const match of line.matchAll(TOKEN)) {
    const className = STYLES[match.slice(1).findIndex((group) => group !== undefined)];
    if (match.index > last) out.push({ text: line.slice(last, match.index) });
    out.push({ text: match[0], className });
    last = match.index + match[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last) });
  return out;
}
