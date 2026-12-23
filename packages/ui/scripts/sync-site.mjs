import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { fingerprint, HISTORY_FILE } from "../src/history.ts";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const REGISTRY = join(ROOT, "packages/ui/registry/components");
const SITE = join(ROOT, "apps/ui");
const TARGET = join(SITE, "src/components/ui");

const COMMON = {
  open: "Controls whether it is open. Leave out to let the component keep track.",
  defaultOpen: "Whether it starts open.",
  onOpenChange: "Called when it opens or closes.",
  value: "The current value. Leave out to let the component keep track.",
  defaultValue: "The value to start with.",
  onValueChange: "Called with the new value.",
  onChange: "Called with the new value.",
  onSelect: "Called with the chosen item.",
  asChild: "Use the child element instead of rendering one.",
  variant: "What it means or how strongly it stands out.",
  size: "How big it is.",
  design: "The visual style.",
  align: "Which edge to line up with the trigger.",
  orientation: "The direction it runs in.",
  placeholder: "Shown while nothing is chosen or typed.",
  searchPlaceholder: "Shown in the empty search box.",
  emptyText: "Shown when nothing matches.",
  label: "The visible label.",
  description: "Supporting text.",
  error: "What went wrong.",
  options: "The choices.",
  items: "The entries to show.",
  length: "How many boxes to show.",
  name: "The form field name.",
  type: "Whether one or several can be active.",
  pressed: "Whether it is on.",
  active: "Marks the current item.",
  disabled: "Turns it off.",
  language: "Shown in the header.",
  filename: "Shown in the header instead of the language.",
  code: "The code to show and copy.",
  showLineNumbers: "Adds line numbers.",
  steps: "The steps, in order.",
  current: "Position of the current step, from 0.",
  columns: "What to show for each row.",
  data: "The rows or points to show.",
  height: "Height of the drawing.",
  ratio: "Width divided by height.",
  page: "The current page, from 1.",
  total: "How many pages there are.",
  max: "The value that means complete.",
  duration: "Milliseconds before a message goes away.",
  openDelay: "Milliseconds to wait before opening.",
  href: "Where it links to.",
  dir: "The reading direction.",
  progress: "Upload progress from 0 to 100.",
  multiple: "Allows more than one file.",
  minSize: "Smallest first panel, as a percentage.",
  maxSize: "Largest first panel, as a percentage.",
  author: "Who sent it.",
  questions: "The questions, in order.",
  defaultAnswers: "Answers to start with, by question id.",
  onComplete: "Called when it is finished.",
  submitLabel: "Text of the last button.",
  title: "The main line of text.",
  status: "How far along it is.",
  count: "How many people reacted.",
  level: "The level.",
  icon: "An icon to show first.",
  tone: "What the message means.",
};

function describe(symbol, checker) {
  const own = ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
  const deprecated = symbol.getJsDocTags(checker).some((tag) => tag.name === "deprecated");
  return own.replace(/\s+/g, " ") || (deprecated ? "Deprecated." : (COMMON[symbol.name] ?? ""));
}

function literalUnion(type) {
  const parts = type.isUnion() ? type.types : [];
  const visible = parts.filter((part) => !(part.flags & ts.TypeFlags.Undefined));
  if (
    visible.length === 0 ||
    !visible.every((part) => part.isStringLiteral?.() || part.isNumberLiteral?.())
  ) {
    return null;
  }
  return visible.map((part) => JSON.stringify(part.value)).join(" | ");
}

function typeText(symbol, node, checker) {
  const type = checker.getTypeOfSymbolAtLocation(symbol, node);
  const written = symbol.valueDeclaration?.type?.getText().replace(/\s+/g, " ");
  return (
    literalUnion(type) ??
    written?.replace(/React\./g, "") ??
    checker
      .typeToString(checker.getNonNullableType(type), node, ts.TypeFormatFlags.NoTruncation)
      .replace(/React\./g, "")
  );
}

function defaultsOf(fn) {
  const defaults = {};
  const pattern = fn?.parameters[0]?.name;
  if (pattern && ts.isObjectBindingPattern(pattern)) {
    for (const element of pattern.elements) {
      if (!element.initializer || !ts.isLiteralExpression(element.initializer)) {
        const word = element.initializer?.getText();
        if (word !== "true" && word !== "false") continue;
      }
      defaults[(element.propertyName ?? element.name).getText()] = element.initializer.getText();
    }
  }
  return defaults;
}

function renderFunction(declaration) {
  if (ts.isFunctionDeclaration(declaration)) return declaration;
  let found;
  const visit = (node) => {
    if (!found && (ts.isArrowFunction(node) || ts.isFunctionExpression(node))) found = node;
    else if (!found) ts.forEachChild(node, visit);
  };
  visit(declaration);
  return found;
}

function propsOf(slug, program) {
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(join(TARGET, `${slug}.tsx`));
  const parts = [];
  for (const exported of checker.getExportsOfModule(checker.getSymbolAtLocation(source))) {
    const symbol =
      exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const declaration = symbol.valueDeclaration;
    if (!declaration || !/^[A-Z]/.test(symbol.name)) continue;
    const signature = checker.getTypeOfSymbolAtLocation(symbol, declaration).getCallSignatures()[0];
    if (!signature) continue;
    const parameter = signature.parameters[0];
    const type = parameter && checker.getTypeOfSymbolAtLocation(parameter, declaration);
    const members = type ? checker.getPropertiesOfType(type) : [];
    const defaults = defaultsOf(renderFunction(declaration));
    const own = members.filter(
      (member) =>
        !["children", "className", "key", "ref"].includes(member.name) &&
        !member.name.startsWith("aria-") &&
        member.declarations?.some((node) => node.getSourceFile().fileName.startsWith(TARGET)),
    );
    parts.push({
      name: symbol.name,
      attributes: members.some((member) => member.name === "tabIndex"),
      props: own.map((member) => ({
        name: member.name,
        type: typeText(member, declaration, checker),
        required: !(member.flags & ts.SymbolFlags.Optional),
        default: defaults[member.name],
        description: describe(member, checker),
      })),
    });
  }
  return parts.sort((a, b) => source.text.indexOf(`${a.name}`) - source.text.indexOf(`${b.name}`));
}

/** Lets `swift-rust-ui update` tell a shipped file from one the project changed. */
function recordHistory(entries) {
  const path = join(REGISTRY, "..", HISTORY_FILE);
  const manifest = readFileSync(join(ROOT, "packages/ui/package.json"), "utf8");
  const { version } = JSON.parse(manifest);
  const history = JSON.parse(readFileSync(path, "utf8"));
  for (const [file, source] of entries) {
    const shipped = Object.entries(history[file] ?? {}).filter(([, since]) => since !== version);
    history[file] = Object.fromEntries(shipped);
    history[file][fingerprint(readFileSync(source, "utf8"))] ??= version;
  }
  const sorted = Object.fromEntries(
    Object.keys(history)
      .sort()
      .map((key) => [key, history[key]]),
  );
  writeFileSync(path, `${JSON.stringify(sorted, null, 2)}\n`);
}

mkdirSync(TARGET, { recursive: true });
const files = readdirSync(REGISTRY);
for (const file of files) copyFileSync(join(REGISTRY, file), join(TARGET, file));
const UTILS = join(ROOT, "packages/ui/registry/lib/utils.ts");
copyFileSync(UTILS, join(SITE, "src/lib/utils.ts"));
recordHistory([...files.map((file) => [file, join(REGISTRY, file)]), ["utils.ts", UTILS]]);

const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(join(SITE, "tsconfig.json"), ts.sys.readFile).config,
  ts.sys,
  SITE,
);
const slugs = files
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.slice(0, -4))
  .filter((slug) => !["avatar-image", "menu", "modal"].includes(slug));
const program = ts.createProgram(
  slugs.map((slug) => join(TARGET, `${slug}.tsx`)),
  config.options,
);
const props = Object.fromEntries(slugs.sort().map((slug) => [slug, propsOf(slug, program)]));
const missing = [];
for (const [slug, parts] of Object.entries(props)) {
  for (const part of parts) {
    for (const prop of part.props) {
      if (!prop.description) missing.push(`${slug}: ${part.name}.${prop.name}`);
    }
  }
}
const output = join(SITE, "src/lib/component-props.json");
const next = `${JSON.stringify(props, null, 2)}\n`;
let before = "";
try {
  before = readFileSync(output, "utf8");
} catch {}
if (before !== next) writeFileSync(output, next);
console.log(`Synced ${files.length} files and the props of ${slugs.length} components.`);
if (missing.length > 0) console.log(`No description:\n  ${missing.join("\n  ")}`);
