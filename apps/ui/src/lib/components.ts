// The component catalog that drives the Components index and the docs sidebar.
//
//   featured  — rebuilt with the variant × size × design dimensions.
//   available — shipping in the @swift-rust/ui registry (installable via the CLI).
//   soon      — planned; not in the registry yet.
//
// `original: true` marks a swift-rust ui original (beyond shadcn parity). They
// live in the same alphabetical list as everything else, with a small badge.

export type ComponentStatus = "featured" | "available" | "soon";

export type CategoryId =
  | "actions"
  | "forms"
  | "navigation"
  | "overlays"
  | "feedback"
  | "content"
  | "chat"
  | "layout"
  | "text"
  | "backgrounds";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  /** The path of a 24 × 24 line icon. */
  icon: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "actions",
    name: "Buttons",
    description: "Buttons, links that look like buttons, and toggles.",
    icon: "M4 8h16v8H4zM9 12h6",
  },
  {
    id: "forms",
    name: "Forms",
    description: "Inputs, pickers, uploads and the fields around them.",
    icon: "M4 5h16v5H4zM4 14h10v5H4zM18 14v5",
  },
  {
    id: "navigation",
    name: "Navigation",
    description: "Site bars, sidebars, tabs, menus and steps.",
    icon: "M4 5h16M4 5v14h16V5M10 5v14",
  },
  {
    id: "overlays",
    name: "Overlays",
    description: "Dialogs, sheets, menus and tips that open above the page.",
    icon: "M4 4h11v11H4zM9 19h11V8",
  },
  {
    id: "feedback",
    name: "Feedback",
    description: "Messages, progress, and what to show while waiting.",
    icon: "M12 8v5M12 16.5v.01M12 3l9.5 17h-19z",
  },
  {
    id: "content",
    name: "Content",
    description: "Cards, tables, charts, code and text.",
    icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  },
  {
    id: "chat",
    name: "Chat",
    description: "Messages, bubbles, attachments and a list that follows along.",
    icon: "M4 5h16v11H11l-5 4v-4H4z",
  },
  {
    id: "layout",
    name: "Layout",
    description: "Ratios, resizable panels, scroll areas and direction.",
    icon: "M4 4h16v16H4zM4 10h16M14 10v10",
  },
  {
    id: "text",
    name: "Text effects",
    description: "Headings and words that move, change or react.",
    icon: "M5 7V5h14v2M12 5v14M9 19h6",
  },
  {
    id: "backgrounds",
    name: "Backgrounds",
    description: "Moving surfaces to put behind a heading or a whole section.",
    icon: "M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0",
  },
];

export interface ComponentEntry {
  name: string;
  slug: string;
  category: CategoryId;
  status: ComponentStatus;
  original?: boolean;
}

export const COMPONENTS: ComponentEntry[] = [
  { name: "Accordion", slug: "accordion", category: "content", status: "featured" },
  { name: "Alert", slug: "alert", category: "feedback", status: "featured" },
  { name: "Alert Dialog", slug: "alert-dialog", category: "overlays", status: "available" },
  { name: "Aspect Ratio", slug: "aspect-ratio", category: "layout", status: "available" },
  { name: "Attachment", slug: "attachment", category: "chat", status: "available" },
  { name: "Avatar", slug: "avatar", category: "content", status: "featured" },
  { name: "Bad Signal", slug: "bad-signal", category: "text", status: "available", original: true },
  { name: "Badge", slug: "badge", category: "content", status: "available" },
  {
    name: "Bank Card",
    slug: "bank-card",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Billboard", slug: "billboard", category: "text", status: "available", original: true },
  { name: "Breadcrumb", slug: "breadcrumb", category: "navigation", status: "available" },
  {
    name: "Browser Frame",
    slug: "browser-frame",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Bubble", slug: "bubble", category: "chat", status: "available" },
  { name: "Button", slug: "button", category: "actions", status: "featured" },
  { name: "Button Group", slug: "button-group", category: "actions", status: "available" },
  { name: "Calendar", slug: "calendar", category: "forms", status: "available" },
  { name: "Callout", slug: "callout", category: "feedback", status: "available" },
  { name: "Card", slug: "card", category: "content", status: "featured" },
  {
    name: "Card Fan",
    slug: "card-fan",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Carousel", slug: "carousel", category: "content", status: "available" },
  { name: "Chart", slug: "chart", category: "content", status: "available" },
  { name: "Checkbox", slug: "checkbox", category: "forms", status: "available" },
  { name: "Code", slug: "code", category: "content", status: "available" },
  {
    name: "Code Block",
    slug: "code-block",
    category: "content",
    status: "available",
    original: true,
  },
  {
    name: "Code Steps",
    slug: "code-steps",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Collapsible", slug: "collapsible", category: "content", status: "available" },
  { name: "Combobox", slug: "combobox", category: "forms", status: "available" },
  { name: "Command", slug: "command", category: "navigation", status: "available" },
  { name: "Context Menu", slug: "context-menu", category: "overlays", status: "available" },
  { name: "Data Table", slug: "data-table", category: "content", status: "available" },
  { name: "Date Picker", slug: "date-picker", category: "forms", status: "available" },
  { name: "Dialog", slug: "dialog", category: "overlays", status: "available" },
  { name: "Direction", slug: "direction", category: "layout", status: "available" },
  { name: "Dock", slug: "dock", category: "navigation", status: "available", original: true },
  {
    name: "Dot Field",
    slug: "dot-field",
    category: "backgrounds",
    status: "available",
    original: true,
  },
  { name: "Drawer", slug: "drawer", category: "overlays", status: "available" },
  { name: "Dropdown Menu", slug: "dropdown-menu", category: "overlays", status: "available" },
  { name: "Empty", slug: "empty", category: "feedback", status: "available" },
  { name: "Field", slug: "field", category: "forms", status: "available" },
  {
    name: "File Upload",
    slug: "file-upload",
    category: "forms",
    status: "available",
    original: true,
  },
  {
    name: "Foggy Window",
    slug: "foggy-window",
    category: "text",
    status: "available",
    original: true,
  },
  { name: "Form", slug: "form", category: "forms", status: "available" },
  {
    name: "Golden Seams",
    slug: "golden-seams",
    category: "text",
    status: "available",
    original: true,
  },
  { name: "Hover Card", slug: "hover-card", category: "overlays", status: "available" },
  { name: "Input", slug: "input", category: "forms", status: "featured" },
  { name: "Input Group", slug: "input-group", category: "forms", status: "available" },
  { name: "Input OTP", slug: "input-otp", category: "forms", status: "available" },
  { name: "Item", slug: "item", category: "content", status: "available" },
  { name: "Kanban", slug: "kanban", category: "content", status: "soon", original: true },
  {
    name: "Jelly Letters",
    slug: "jelly-letters",
    category: "text",
    status: "available",
    original: true,
  },
  { name: "Kbd", slug: "kbd", category: "content", status: "available" },
  { name: "Label", slug: "label", category: "forms", status: "featured" },
  {
    name: "Link Button",
    slug: "link-button",
    category: "actions",
    status: "available",
    original: true,
  },
  { name: "Marker", slug: "marker", category: "chat", status: "available" },
  { name: "Menubar", slug: "menubar", category: "navigation", status: "available" },
  { name: "Message", slug: "message", category: "chat", status: "available" },
  { name: "Message Scroller", slug: "message-scroller", category: "chat", status: "available" },
  { name: "Native Select", slug: "native-select", category: "forms", status: "available" },
  { name: "Navbar", slug: "navbar", category: "navigation", status: "available", original: true },
  { name: "Navigation Menu", slug: "navigation-menu", category: "navigation", status: "available" },
  { name: "Pagination", slug: "pagination", category: "navigation", status: "available" },
  {
    name: "Photo Line",
    slug: "photo-line",
    category: "content",
    status: "available",
    original: true,
  },
  {
    name: "Photo Tunnel",
    slug: "photo-tunnel",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Popover", slug: "popover", category: "overlays", status: "available" },
  { name: "Progress", slug: "progress", category: "feedback", status: "available" },
  { name: "Questionnaire", slug: "questionnaire", category: "forms", status: "available" },
  { name: "Radio Group", slug: "radio-group", category: "forms", status: "available" },
  {
    name: "Record Fan",
    slug: "record-fan",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Resizable", slug: "resizable", category: "layout", status: "available" },
  {
    name: "Rich Text Editor",
    slug: "rich-text-editor",
    category: "forms",
    status: "available",
    original: true,
  },
  {
    name: "Scratch Off",
    slug: "scratch-off",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Scroll Area", slug: "scroll-area", category: "layout", status: "available" },
  { name: "Select", slug: "select", category: "forms", status: "available" },
  { name: "Separator", slug: "separator", category: "layout", status: "available" },
  { name: "Sheet", slug: "sheet", category: "overlays", status: "available" },
  {
    name: "Shell Session",
    slug: "shell-session",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Sidebar", slug: "sidebar", category: "navigation", status: "available" },
  { name: "Skeleton", slug: "skeleton", category: "feedback", status: "available" },
  {
    name: "Slide Wheel",
    slug: "slide-wheel",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Slider", slug: "slider", category: "forms", status: "available" },
  { name: "Sonner", slug: "sonner", category: "feedback", status: "available" },
  { name: "Spinner", slug: "spinner", category: "feedback", status: "available" },
  { name: "Stepper", slug: "stepper", category: "navigation", status: "available", original: true },
  {
    name: "Story Reel",
    slug: "story-reel",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Switch", slug: "switch", category: "forms", status: "available" },
  { name: "Table", slug: "table", category: "content", status: "available" },
  { name: "Tabs", slug: "tabs", category: "navigation", status: "available" },
  {
    name: "Tape Shelf",
    slug: "tape-shelf",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Text Wake", slug: "text-wake", category: "text", status: "available", original: true },
  { name: "Textarea", slug: "textarea", category: "forms", status: "available" },
  {
    name: "Title Arc",
    slug: "title-arc",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Toast", slug: "toast", category: "feedback", status: "available" },
  { name: "Toggle", slug: "toggle", category: "actions", status: "available" },
  { name: "Toggle Group", slug: "toggle-group", category: "actions", status: "available" },
  { name: "Tooltip", slug: "tooltip", category: "overlays", status: "available" },
  { name: "Trace", slug: "trace", category: "content", status: "available" },
  { name: "Typography", slug: "typography", category: "content", status: "available" },
  {
    name: "Wave Player",
    slug: "wave-player",
    category: "content",
    status: "available",
    original: true,
  },
  { name: "Word Flock", slug: "word-flock", category: "text", status: "available", original: true },
  {
    name: "Workflow",
    slug: "workflow",
    category: "content",
    status: "available",
    original: true,
  },
  {
    name: "World Map",
    slug: "world-map",
    category: "content",
    status: "available",
    original: true,
  },
];

export const ALL_COMPONENTS = COMPONENTS;

export const FEATURED_COMPONENTS = COMPONENTS.filter((c) => c.status === "featured");

export const COMPONENT_COUNTS = {
  total: COMPONENTS.length,
  featured: COMPONENTS.filter((c) => c.status === "featured").length,
  available: COMPONENTS.filter((c) => c.status !== "soon").length,
};
