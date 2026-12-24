# @swift-rust/ui

A shadcn-style component registry for swift-rust — components are copied into
your project, you own the code. Built for **Tailwind CSS v4** (it uses
v4-native utilities like `outline-hidden`, `shadow-xs`, `bg-linear-to-br`,
`size-*`, and `p-(--var)`; Tailwind v3 is not supported).

## Styles

Every component comes in twelve styles. A style is a class, `design-` and its name.
Put it on one component, on a section, or on `<html>` for the whole app: everything
inside takes the style, including the dialogs and menus that open from it.

```tsx
<main className="design-glass">
  <Card>…</Card>
  <Button>Save</Button>
</main>
```

| Style | Class | Look |
| --- | --- | --- |
| Flat | `design-flat` | Plain color, thin borders. The default. |
| Soft | `design-soft` | Pale fills, large corners, no borders. |
| 3D | `design-3d` | Raised, with an edge that presses down. |
| Glass | `design-glass` | See-through, with the background blurred behind it. |
| Neumorphic | `design-neo` | Pushed out of the page, or pressed into it. |
| Brutal | `design-brutal` | Thick borders, hard shadows, square corners. |
| Gradient | `design-gradient` | Colors that run into each other. |
| Clay | `design-clay` | Round and puffy. |
| Glow | `design-glow` | Lit edges, made for dark pages. |
| Retro | `design-retro` | Desktop software from the nineties. |
| Terminal | `design-terminal` | Green text on black, in a fixed-width font. |
| Sketch | `design-sketch` | Drawn by hand, with uneven lines. |

`Button`, `LinkButton`, `Input`, `Textarea`, `Card`, `Alert`, `Accordion`, `Avatar` and
`Navbar` also take it as a prop:

```tsx
<Button design="3d">Raised</Button>
<Button design="brutal" variant="destructive" size="lg">Delete</Button>
```

The styles are in `designs.css`, which the CLI copies into your project and imports in
your `globals.css`. Each one is a short list of variables, so you can change it or add
your own.

## Usage

```bash
# initialize lib/utils.ts (cn helper) + dependencies
bunx @swift-rust/ui init

# add components
bunx @swift-rust/ui add button card input

# update the package and the components you added
bunx @swift-rust/ui@latest update

# list everything
bunx @swift-rust/ui list

# add all 75
bunx @swift-rust/ui add --all
```

`update` replaces the files that are still as they were shipped. The ones you changed are
listed and left alone; `--overwrite` replaces those too. Running a formatter over the
files doesn't count as a change.

Components land in `components/ui/` and import `cn` from `@/lib/utils`. Some share a
helper file, such as `modal.tsx` or `menu.tsx`, and the CLI adds it for you. Every
component has a live example, its props and accessibility notes at
[ui.multivrs.space](https://ui.multivrs.space).

## Theming

Components use the standard shadcn token names through Tailwind v4 theme
utilities (`bg-primary`, `text-muted-foreground`, `border-border`, …). Projects
scaffolded with `create-swift-rust` define these in `globals.css` via
`@theme inline` mapped onto `--ui-*` custom properties — override the `--ui-*`
values (light + `.dark`) to retheme everything.
