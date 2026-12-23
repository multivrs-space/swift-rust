export interface ComponentDoc {
  description: string;
  /** How it works with a keyboard and screen reader, and what is left to you. */
  accessibility?: string[];
  composition?: string;
}

export const COMPONENT_DOCS: Record<string, ComponentDoc> = {
  accordion: {
    description: "Stacked sections that open and close.",
    accessibility: [
      "Each heading is a button that says whether its section is open.",
      "Tab moves between headings. Enter or Space opens and closes one.",
      "Pass `disabled` to `AccordionTrigger` to stop a section from opening.",
    ],
    composition: `Accordion
└── AccordionItem
    ├── AccordionTrigger
    └── AccordionContent`,
  },
  alert: {
    description: "A message about something that just happened or needs attention.",
    accessibility: [
      'It has `role="alert"`, so screen readers read it out when it appears.',
      "For text that is always on the page, use a Callout instead.",
    ],
    composition: `Alert
├── Icon
├── AlertTitle
├── AlertDescription
└── AlertAction`,
  },
  "alert-dialog": {
    description: "Asks people to confirm before something serious happens.",
    accessibility: [
      "Focus stays inside until someone chooses, and then returns to the button that opened it.",
      "Escape cancels. Pressing outside does nothing, so a choice can't be made by accident.",
      "The title and description are read out when it opens. Always include both.",
    ],
    composition: `AlertDialog
├── AlertDialogTrigger
└── AlertDialogContent
    ├── AlertDialogHeader
    │   ├── AlertDialogTitle
    │   └── AlertDialogDescription
    └── AlertDialogFooter
        ├── AlertDialogCancel
        └── AlertDialogAction`,
  },
  "aspect-ratio": {
    description: "Keeps an image or video in one shape at every width.",
    accessibility: ["It only sets the shape. Give the image inside its own `alt` text."],
  },
  attachment: {
    description: "A file in a message or form, with its upload progress, errors and actions.",
    accessibility: [
      "Give buttons in `actions` a label that includes the file name, such as “Remove report.pdf”.",
      "The status is written out in words as well as shown in colour.",
      "Upload progress is exposed as a progress bar.",
    ],
    composition: `AttachmentList
└── Attachment`,
  },
  avatar: {
    description: "A picture of a person, with initials when there is none.",
    accessibility: [
      'Give `AvatarImage` an `alt` with the person\'s name, or `alt=""` when the name is written beside it.',
      "`AvatarBadge` is only a colour. If it means something, such as being online, write that in it with `sr-only` text.",
    ],
    composition: `AvatarGroup
└── Avatar
    ├── AvatarImage
    ├── AvatarFallback
    └── AvatarBadge`,
  },
  "bad-signal": {
    description:
      "Words on an old TV with a bad signal. The pointer disturbs them, and a press makes the picture roll.",
    accessibility: [
      "The words are real text under the picture. Screen readers, search and copy get them as usual.",
      "For people who prefer less motion the words stand still, and new words appear at once.",
      "The words keep moving by themselves. Use `idle={0}` where people need to read or concentrate.",
      'To have new words read out, put them inside an element with `role="status"`.',
      "Where the browser can't draw the effect, the plain words show.",
    ],
  },
  badge: {
    description: "A small label for a status, count or category.",
    accessibility: ["Say what the badge means in its text. Don't rely on colour alone."],
  },
  "bank-card": {
    description: "A payment card that leans, turns over, and has its own engraved pattern.",
    accessibility: [
      "Screen readers hear the bank, the last four digits, the name and the expiry date.",
      "The card turns over with a button, so it works with Enter and Space. The side facing away can't be reached.",
      "A frozen card says so in words, not only with frost.",
      "People who prefer less motion see the other side at once, and the card doesn't lean.",
    ],
  },
  billboard: {
    description:
      "A billboard of three-sided slats that turn, one after another, to show the next poster.",
    accessibility: [
      "Screen readers get the words of every poster at once, as one piece of text.",
      "It waits while a pointer rests on it, so people can finish reading.",
      "For people who prefer less motion it stands still, and a press changes the poster at once.",
      "Posters change by themselves. Use `every={0}` where people need to concentrate, and don't put anything on a poster that people can find nowhere else.",
    ],
  },
  breadcrumb: {
    description: "Shows where a page sits and links back up.",
    accessibility: [
      "It is a navigation landmark named “Breadcrumb”.",
      "The last item is marked as the current page, and separators are hidden from screen readers.",
    ],
    composition: `Breadcrumb
├── BreadcrumbItem
│   └── BreadcrumbLink
├── BreadcrumbSeparator
└── BreadcrumbPage`,
  },
  "browser-frame": {
    description: "A browser window with pages that people can click through.",
    accessibility: [
      "Back, Forward and the links inside are ordinary buttons and links.",
      "The address is read out when the page changes. Pages that aren't open can't be reached.",
      "It never moves on by itself for people who prefer less motion.",
    ],
    composition: `BrowserFrame
└── BrowserPage`,
  },
  bubble: {
    description: "One piece of a conversation, on the left for others or the right for the reader.",
    accessibility: [
      "Colour and side aren't announced. Wrap bubbles in a Message so people know who wrote them.",
      "A reaction is a toggle button. Give every one a `label`.",
    ],
    composition: `BubbleGroup
└── Bubble
    └── BubbleReaction`,
  },
  button: {
    description: "Starts an action. Comes in six variants, ten sizes and twelve styles.",
    accessibility: [
      "It is a real button, so Enter and Space work and it can be reached with Tab.",
      "Icon-only buttons need an `aria-label`.",
      "Use `asChild` with a link when it goes to another page.",
      'It submits the form it sits in unless you set `type="button"`.',
    ],
  },
  "button-group": {
    description: "Joins related buttons into one control.",
    accessibility: ['It has `role="group"`. Name it with `aria-label`.'],
    composition: `ButtonGroup
├── Button
├── Button
└── Button`,
  },
  calendar: {
    description: "A month to choose a day from.",
    accessibility: [
      "One day can be reached with Tab. Arrow keys move by day and by week.",
      "Home and End go to the start and end of the week. Page Up and Page Down change the month.",
      "Each day is read out in full, such as “Thursday, June 18, 2026”.",
    ],
  },
  callout: {
    description: "A tinted note inside an article or form.",
    accessibility: [
      "It is plain content in the page and isn't announced. For something that just happened, use an Alert.",
    ],
  },
  card: {
    description: "A surface that groups related content.",
    accessibility: [
      "It adds no role. Use a heading that fits your page outline inside `CardTitle` if the default doesn't.",
    ],
    composition: `Card
├── CardHeader
│   ├── CardTitle
│   ├── CardDescription
│   └── CardAction
├── CardContent
└── CardFooter`,
  },
  "card-fan": {
    description: "A pile of cards that spreads out like a hand of playing cards.",
    composition: `CardFan
├── FanCard
└── FanCard`,
    accessibility: [
      "It opens when someone moves to it with Tab. The left and right arrow keys go from card to card, and Escape closes it.",
      "On a touch screen the first tap opens the cards and the second one follows the link, so nobody leaves by accident.",
      "It is a list, and screen readers can read every card while the pile is closed.",
      "For people who prefer less motion, the cards change place at once.",
    ],
  },
  carousel: {
    description: "A row of items that scrolls sideways and snaps into place.",
    accessibility: [
      "Name it with `aria-label`.",
      "The strip can be focused, and arrow keys scroll it. The previous and next buttons do the same.",
      "Scrolling isn't animated for people who prefer less motion.",
    ],
    composition: `Carousel
├── CarouselItem
├── CarouselItem
└── CarouselItem`,
  },
  chart: {
    description:
      "Eight types of chart in 24 variants, from areas and bars to gauges and heatmaps. It needs no library.",
    accessibility: [
      "Set `label` to say what the chart shows.",
      "Press Tab to reach a chart, then the arrow keys to read each point. Screen readers say the values.",
      "In area and line charts, hold Shift with the arrow keys to compare two points. Press Escape to stop.",
      "The Table button shows the same numbers as a table.",
      "The colours stay apart for people with colour blindness. If you change them, check yours too.",
      "It doesn't move for people who ask their device for less motion.",
    ],
  },
  checkbox: {
    description: "Turns one option on or off.",
    accessibility: [
      "It is the browser's own checkbox. Space turns it on and off.",
      "Put it inside a `<label>`, or link one with `id` and `htmlFor`.",
    ],
  },
  code: {
    description: "Inline code and simple blocks of plain text.",
    accessibility: ["Both parts are plain `<code>` and `<pre>` elements."],
  },
  "code-block": {
    description: "Code with colours, line numbers and a copy button.",
    accessibility: [
      "The copy button is labelled “Copy code”, and says “Copied” afterwards.",
      "Line numbers can't be selected, so they don't end up in a manual copy.",
    ],
  },
  "code-steps": {
    description: "Code that changes step by step, with a note for each change.",
    accessibility: [
      "Each new step is read out with its number, title and note.",
      "People who prefer less motion see the new code at once, and it never moves on by itself for them.",
      "Changed lines have a mark at the side, so colour isn't the only sign.",
    ],
  },
  collapsible: {
    description: "One section that opens and closes.",
    accessibility: [
      "The trigger says whether the content is open, also with `asChild`.",
      "Closed content is taken off the page, so it can't be reached by accident.",
    ],
    composition: `Collapsible
├── CollapsibleTrigger
└── CollapsibleContent`,
  },
  combobox: {
    description: "A searchable list for picking one of many.",
    accessibility: [
      "Set `label` to name it.",
      "Arrow keys move through the matches and Enter chooses one.",
      "Escape closes it and returns to the button.",
    ],
  },
  command: {
    description: "A list of actions to search and run from the keyboard.",
    accessibility: [
      "Focus stays in the search box while arrow keys move through the results.",
      "Enter runs the highlighted command.",
      "When nothing matches, that is announced.",
    ],
  },
  "context-menu": {
    description: "A menu that opens where people right-click.",
    accessibility: [
      "The area can be focused. The Menu key or Shift+F10 opens the menu there.",
      "Arrow keys move, a letter jumps to an item, and Enter chooses.",
      "Many people never find a context menu. Offer the same actions somewhere visible too.",
    ],
    composition: `ContextMenu
├── ContextMenuTrigger
└── ContextMenuContent
    ├── ContextMenuLabel
    ├── ContextMenuItem
    └── ContextMenuSeparator`,
  },
  "data-table": {
    description: "A table from your data, with columns people can sort.",
    accessibility: [
      "Sortable headings are buttons, and the current order is announced.",
      "It is a real table, so screen readers can move through it by row and column.",
    ],
  },
  "date-picker": {
    description: "A field that opens a calendar.",
    accessibility: [
      "Opening it moves focus to the chosen day, or to today.",
      "The arrow keys work as they do in Calendar. Escape closes it.",
      "Let people type the date as well if it may be far away, such as a birthday.",
    ],
  },
  dialog: {
    description: "A window over the page for a short task.",
    accessibility: [
      "Focus moves in when it opens, stays inside, and returns to the trigger afterwards.",
      "Escape or pressing outside closes it.",
      "`DialogTitle` names it. Always include one.",
    ],
    composition: `Dialog
├── DialogTrigger
└── DialogContent
    ├── DialogHeader
    │   ├── DialogTitle
    │   └── DialogDescription
    └── DialogFooter
        └── DialogClose`,
  },
  direction: {
    description: "Sets left-to-right or right-to-left for everything inside.",
    accessibility: ["It sets `dir` on the page, which screen readers and the browser both use."],
  },
  dock: {
    description: "A small bar of buttons that grows into a panel when someone presses one.",
    composition: `Dock
├── DockItem
└── DockItem`,
    accessibility: [
      "Each button says whether its panel is open. Tab goes from the button into the panel.",
      "Escape closes the panel, and focus goes back to the button. A press outside closes it too.",
      "The buttons show only icons, so each one needs a clear `label`. It is also the heading of the panel.",
      "For people who prefer less motion, the bar changes size at once.",
    ],
  },
  "dot-field": {
    description: "A field of dots that moves in waves behind your content.",
    accessibility: [
      "The dots are hidden from screen readers. What you put inside is read as usual.",
      "People who prefer less motion see a still picture.",
      "For movement that stays on screen, add a button that sets `paused`.",
    ],
  },
  drawer: {
    description: "A panel that rises from the bottom of the screen.",
    accessibility: [
      "It behaves like a Dialog: focus stays inside, and Escape closes it.",
      "`DrawerTitle` names it. Always include one.",
    ],
    composition: `Drawer
├── DrawerTrigger
└── DrawerContent
    ├── DrawerHeader
    │   ├── DrawerTitle
    │   └── DrawerDescription
    └── DrawerFooter
        └── DrawerClose`,
  },
  "dropdown-menu": {
    description: "A menu of actions that opens from a button.",
    accessibility: [
      "Enter, Space or the down arrow opens it and moves to the first item.",
      "Arrow keys, Home and End move. Typing a letter jumps to an item.",
      "Escape closes it and returns to the button.",
    ],
    composition: `DropdownMenu
├── DropdownMenuTrigger
└── DropdownMenuContent
    ├── DropdownMenuLabel
    ├── DropdownMenuItem
    └── DropdownMenuSeparator`,
  },
  empty: {
    description: "Explains why there is nothing here and what to do next.",
    accessibility: [
      "The title is a heading, so people can find it when they skip between headings.",
    ],
    composition: `Empty
├── EmptyMedia
├── EmptyTitle
└── EmptyDescription`,
  },
  field: {
    description: "Lays out a control with its label, help and error.",
    accessibility: [
      "Link the label with `htmlFor`, and the help or error with `aria-describedby`.",
      "Set `aria-invalid` on the control when there is an error.",
    ],
    composition: `FieldGroup
└── Field
    ├── FieldLabel
    ├── Control
    ├── FieldDescription
    └── FieldError`,
  },
  "file-upload": {
    description: "Lets people drop or choose files, and checks their type and size.",
    accessibility: [
      "The drop area is a button, so nobody has to drag.",
      "Files that aren't allowed are named in a message that is read out.",
      "Every remove button includes its file name.",
    ],
  },
  "foggy-window": {
    description:
      "Words written with a finger on a steamed-up window. Drops run down, the pointer wipes the glass, and a press breathes on it.",
    accessibility: [
      "Screen readers get all the words at once, as one piece of text.",
      "The words don't change while a pointer rests on the window, so people can finish reading.",
      "For people who prefer less motion the window stands still, and a press changes the words at once.",
      "The letters are dark, so keep the steam pale if you set `--fog`. A photo behind the glass only decorates, and screen readers don't mention it.",
    ],
  },
  form: {
    description: "A form with fields that connect their own label, help and error.",
    accessibility: [
      "`FormField` links the label, help and error to the control for you.",
      "It needs exactly one control inside to do that.",
    ],
    composition: `Form
└── FormField
    └── Input`,
  },
  "golden-seams": {
    description:
      "Words like broken pottery mended with gold. They crack under the pointer, and a press breaks them apart.",
    accessibility: [
      "The words stay real text, so screen readers, search and copying work as usual.",
      "Breaking the letters is only for fun. Inside a link or button, a press still does what it should.",
      "People who prefer less motion see the plain words, standing still.",
      "The letters keep your text color, so the words stay readable under the gold.",
    ],
  },
  "hover-card": {
    description: "A preview that appears when people pause on a link.",
    accessibility: [
      "It also opens when the link inside gets keyboard focus, and Escape closes it.",
      "Touch screens can't hover. Don't put anything here that isn't available elsewhere.",
    ],
    composition: `HoverCard
├── HoverCardTrigger
└── HoverCardContent`,
  },
  input: {
    description: "A one-line text field.",
    accessibility: [
      "Every field needs a label. A placeholder isn't one, because it disappears.",
      "Set `aria-invalid` when the value is wrong, and `autoComplete` where it fits.",
    ],
  },
  "input-group": {
    description: "A text field with something fixed before or after it.",
    accessibility: [
      "Give the field inside an `aria-label` or a `<label>`. The text beside it isn't its name.",
    ],
    composition: `InputGroup
├── InputGroupAddon
├── input
└── InputGroupAddon`,
  },
  "input-otp": {
    description: "Separate boxes for a one-time code.",
    accessibility: [
      "Each box is announced by position, such as “Digit 2 of 6”.",
      "Pasting a whole code fills every box, and phones can offer the code from a message.",
      "Backspace and the arrow keys move between boxes.",
    ],
  },
  item: {
    description: "A row with an icon, two lines of text and actions.",
    accessibility: ["It adds no role. In a list, wrap each one in an `<li>`."],
    composition: `Item
├── ItemMedia
├── ItemContent
│   ├── ItemTitle
│   └── ItemDescription
└── ItemActions`,
  },
  kanban: {
    description: "Planned: a board with cards to drag between columns.",
  },
  "jelly-letters": {
    description:
      "Letters made of jelly. They wobble and hop, dodge the pointer, and people can pull one and let it go.",
    accessibility: [
      "The words stay real text, so screen readers, search and copying work as usual.",
      "Pulling and pressing are only for fun. Inside a link or button, a press still does what it should.",
      "People who prefer less motion see the words in the normal text color, standing still.",
      "Bright colors can be hard to read on a light page. Use big, bold letters, or pick darker `colors` there.",
    ],
  },
  kbd: {
    description: "Shows a key or shortcut.",
    accessibility: [
      "It is a `<kbd>` element. Write symbols in words too if they matter, such as “Command”.",
    ],
  },
  label: {
    description: "Names a form field.",
    accessibility: [
      "Pass `htmlFor` with the `id` of its field. Pressing the label then focuses the field.",
    ],
  },
  "link-button": {
    description: "A link that looks like a button, with an arrow that shows where it goes.",
    accessibility: [
      "It is a real `<a>`, so it opens in a new tab with a middle click and is announced as a link.",
      "Links to other sites open a new tab and say so to screen readers.",
      "Use `Button` for something that happens on the page, such as saving.",
    ],
  },
  marker: {
    description: "A line between messages for dates, events and work in progress.",
    accessibility: [
      'Use `variant="status"` for text that changes. It is read out when it does.',
      "The moving dots stay still for people who prefer less motion.",
    ],
  },
  menubar: {
    description: "A row of menus, as in a desktop app.",
    accessibility: [
      "Tab reaches it once. Left and right arrows move between menus.",
      "The down arrow opens a menu, and Escape closes it.",
    ],
    composition: `Menubar
└── MenubarMenu
    ├── MenubarItem
    │   └── MenubarShortcut
    └── MenubarSeparator`,
  },
  message: {
    description: "A message with its author, time, avatar and extras.",
    accessibility: [
      "Each message is announced with its author and time.",
      "If you hide the author on screen, screen readers still get the name.",
    ],
    composition: `MessageList
└── Message
    ├── Bubble
    └── Attachment`,
  },
  "message-scroller": {
    description:
      "A conversation that follows new messages, and stays put while someone reads older ones.",
    accessibility: [
      "It is a log region, so new messages are read out politely.",
      "The conversation can be focused and scrolled with the keyboard.",
      "New messages don't move the page while someone is reading further up.",
    ],
  },
  "native-select": {
    description: "The browser's own select, with a custom arrow.",
    accessibility: [
      "It is the browser's own select, with the picker people know from their device.",
      "Link a label with `id` and `htmlFor`.",
    ],
  },
  navbar: {
    description:
      "The bar at the top of a site: name, links, menus and actions, in five layouts. The links fold into a menu button when the bar gets narrow.",
    accessibility: [
      "The current page is marked with `aria-current`, on a menu link too.",
      "Menus open with Enter or Space, and Escape or moving on closes them.",
      "Links in the small-screen menu are at least 44 pixels tall.",
    ],
  },
  "navigation-menu": {
    description: "Site navigation with links that open under each heading.",
    accessibility: [
      "Menus open on hover, on press and with Enter. They never need a mouse.",
      "Escape closes the open one.",
      "It is a navigation landmark named “Main”. Pass `aria-label` if you have more than one.",
    ],
    composition: `NavigationMenu
└── NavigationMenuList
    └── NavigationMenuItem
        ├── NavigationMenuTrigger
        └── NavigationMenuContent
            └── NavigationMenuLink`,
  },
  pagination: {
    description: "Moves between numbered pages.",
    accessibility: [
      "It is a navigation landmark, and the current page is marked.",
      "Every button is announced, such as “Page 4” or “Next page”.",
    ],
  },
  "photo-line": {
    description:
      "Photos pegged to washing lines. They sway in the wind, and a pressed photo comes off its peg.",
    accessibility: [
      "Every photo is a button or a link. When someone reaches one with the keyboard, its line brings it to the middle.",
      "The lines stop while the pointer or the keyboard is on a photo, and a button stops the wind for good.",
      "An open photo is a real dialog. Escape, the close button or a press outside puts it back.",
      "For people who prefer less motion, the photos hang still.",
      "Every photo needs an `alt`. If the photo is a link, say where it goes.",
    ],
  },
  "photo-tunnel": {
    description:
      "A tunnel of photos to glide through. The view turns toward the pointer, holding speeds it up, and a pressed photo flies out of the wall.",
    accessibility: [
      "Each photo has a button for the keyboard. It appears when someone reaches it, and it opens and closes that photo.",
      "Escape or another press puts an open photo back, and screen readers hear its title.",
      "There is a pause button, and the tunnel stops by itself while a photo is open or it is out of view.",
      "For people who prefer less motion, the tunnel stands still, the view doesn't turn, and photos open without the flight.",
      "The wheel moves through the tunnel instead of the page. On a long page, use `wheel={false}`.",
    ],
  },
  popover: {
    description: "A small panel that opens beside a button.",
    accessibility: [
      "Focus moves in when it opens. Escape returns to the button.",
      "Name it with `aria-label` on `PopoverContent`.",
    ],
    composition: `Popover
├── PopoverTrigger
└── PopoverContent`,
  },
  progress: {
    description: "Shows how far along something is.",
    accessibility: [
      "Name it with `aria-label`, such as “Storage used”. The value is announced as a percentage.",
    ],
  },
  questionnaire: {
    description: "Questions shown one at a time, with single, multiple and written answers.",
    accessibility: [
      "Moving on puts focus on the next question.",
      "Options are real radio buttons and checkboxes, so the usual keys work.",
      "A missing answer is announced and linked to its question.",
    ],
  },
  "radio-group": {
    description: "Picks exactly one of a few options.",
    accessibility: [
      "Tab reaches the group once. Arrow keys change the choice.",
      "Name the group with `aria-label`.",
    ],
    composition: `RadioGroup
├── RadioGroupItem
└── RadioGroupItem`,
  },
  "record-fan": {
    description:
      "A fan of album covers with a record in each. Press the middle one and the record slides out and spins.",
    accessibility: [
      "There is a pause button. The covers also wait while the pointer rests on them, while someone uses them with the keyboard, while a record spins, and while they are out of view.",
      "Tab goes to the cover in the middle. The arrow keys, Home and End choose another one, and Enter plays its record.",
      "While it is paused, screen readers hear each new title.",
      "For people who prefer less motion, it doesn't move on by itself, the covers change at once and the record lies still.",
      "The mouse wheel moves the covers instead of the page. Set `wheel={false}` on a long page, so people don't get stuck.",
      "It shows a record but plays no sound. If you start music in `onPlay`, stop it there too.",
    ],
  },
  resizable: {
    description: "Two panels with a handle between them.",
    accessibility: [
      "The handle can be focused. Left and right arrows move it, and Home and End go to the limits.",
      "Its position is announced as a percentage.",
    ],
    composition: `ResizablePanelGroup
├── ResizablePanel
├── ResizableHandle
└── ResizablePanel`,
  },
  "rich-text-editor": {
    description:
      "A text field with headings, lists, links and other formatting. It gives you clean HTML.",
    accessibility: [
      "The toolbar is one Tab stop. Left and right arrows move along it.",
      "Buttons say whether their formatting is on where the cursor is.",
      "Ctrl or Command with B, I, U and K work, and so does typing `# `, `- `, `1. ` or `> ` to start a line.",
      "Give it a name with `aria-label`, or with `aria-labelledby` and the id of a visible label.",
    ],
  },
  "scratch-off": {
    description: "A foil cover that people rub off to see what is underneath.",
    accessibility: [
      "The cover is a button. Enter or Space takes it off, and focus moves to what was underneath.",
      "Nobody has to drag. A tap clears a patch, and a second tap in the same place clears the rest.",
      "Screen readers don't read what is underneath until the cover is off.",
      "Without JavaScript there is no cover, so nothing stays hidden.",
    ],
  },
  "scroll-area": {
    description: "A box that scrolls, with a slim scrollbar.",
    accessibility: [
      "Add `tabIndex={0}`, a role and a name when nothing inside can be focused, so the keyboard can scroll it.",
    ],
  },
  select: {
    description: "The browser's own select, styled to match.",
    accessibility: [
      "It is the browser's own select, with the picker people know from their device.",
      "Link a label with `id` and `htmlFor`.",
    ],
  },
  separator: {
    description: "A line between things.",
    accessibility: [
      "It is announced as a separator. For a line that is only decoration, add `aria-hidden`.",
    ],
  },
  sheet: {
    description: "A panel that slides in from any side.",
    accessibility: [
      "It behaves like a Dialog: focus stays inside, and Escape closes it.",
      "`SheetTitle` names it. Always include one.",
    ],
    composition: `Sheet
├── SheetTrigger
└── SheetContent
    ├── SheetTitle
    ├── SheetDescription
    └── SheetClose`,
  },
  "shell-session": {
    description: "A terminal that types out commands and shows what they print.",
    accessibility: [
      "Screen readers get the whole session as text at once, not letter by letter.",
      "People who prefer less motion see the finished session straight away.",
      "Play, pause and every step are buttons, so all of it works from the keyboard.",
    ],
  },
  sidebar: {
    description: "App navigation down the side that can be hidden.",
    accessibility: [
      "The trigger says whether the sidebar is open.",
      "A closed sidebar can't be reached with Tab.",
      "The active item is marked as the current page.",
    ],
    composition: `SidebarProvider
├── Sidebar
│   ├── SidebarHeader
│   └── SidebarContent
│       ├── SidebarGroupLabel
│       └── SidebarItem
└── SidebarTrigger`,
  },
  skeleton: {
    description: "Holds the place of content while it loads.",
    accessibility: [
      "Hide the group with `aria-hidden`, and say that something is loading in text nearby.",
    ],
  },
  "slide-wheel": {
    description:
      "A slide projector for pictures. A round tray turns, and the next picture comes into focus on the wall.",
    accessibility: [
      "There is a pause button. The tray also waits while the pointer rests on it, while someone uses it with the keyboard, and while it is out of view.",
      "The titles are buttons. The arrow keys turn the tray, and there are buttons for the previous and the next slide.",
      "While it is paused, screen readers hear the title of each new slide.",
      "For people who prefer less motion, it doesn't start by itself, and the pictures change at once.",
      "Every picture needs an `alt`. If the picture is a link, say where it goes.",
    ],
  },
  slider: {
    description: "Picks a number along a track.",
    accessibility: [
      "It is the browser's own range input, so arrow keys, Home and End work.",
      "Name it with a label or `aria-label`.",
    ],
  },
  sonner: {
    description: "Short messages in the corner, sent from anywhere.",
    accessibility: [
      "Messages are read out politely. Errors interrupt.",
      "They stay while the pointer or focus is on them, and each has a dismiss button.",
      "Don't put anything here that people must act on.",
    ],
    composition: `Application
├── Trigger calling toast()
└── Toaster`,
  },
  spinner: {
    description: "Shows that something is loading.",
    accessibility: ["It is announced as “Loading”. Pass `aria-label` to say what is loading."],
  },
  stepper: {
    description: "Shows where people are in a fixed set of steps.",
    accessibility: [
      "It is an ordered list. The current step is marked, and finished ones are announced as done.",
      "Steps aren't links. Offer Back and Next buttons as well.",
    ],
  },
  "story-reel": {
    description: "Slides that move on by themselves, and wait when someone wants to look longer.",
    composition: `StoryReel
├── StorySlide
└── StorySlide`,
    accessibility: [
      "Nobody has to keep up. There is a pause button, holding the picture stops the timer, and so does moving to a link in a slide with the keyboard.",
      "The lines at the top are buttons that say which slide they open. The left and right arrow keys work too.",
      "For people who prefer less motion, it doesn't start by itself.",
      "It also waits while it is out of view, or when the tab is in the background.",
    ],
  },
  switch: {
    description: "Turns a setting on or off at once.",
    accessibility: [
      "It is announced as a switch that is on or off, and Space changes it.",
      "Link a label with `id` and `htmlFor`.",
      "Use it for settings that apply at once. In a form with a save button, use a Checkbox.",
    ],
  },
  table: {
    description: "Table parts with matching styles.",
    accessibility: [
      "It uses real table elements. Use `TableHead` for headings so each cell is announced with its column.",
    ],
    composition: `Table
├── TableHeader
│   └── TableRow
│       └── TableHead
└── TableBody
    └── TableRow
        └── TableCell`,
  },
  tabs: {
    description: "Switches between views in the same place.",
    accessibility: [
      "Tab reaches the selected tab. Left and right arrows, Home and End change it.",
      "Name the row with `aria-label` on `TabsList`.",
    ],
    composition: `Tabs
├── TabsList
│   ├── TabsTrigger
│   └── TabsTrigger
├── TabsContent
└── TabsContent`,
  },
  "text-wake": {
    description: "Words that move like water when someone passes through them.",
    accessibility: [
      "Screen readers get the whole sentence once, not letter by letter.",
      "People can still select and copy the words.",
      "For people who prefer less motion, the letters stay still.",
      "In scripts with joined letters, such as Arabic, each word moves in one piece.",
    ],
  },
  "tape-shelf": {
    description:
      "A box of cassettes and a player. A tape flies out of the box into the player, and its reels wind while it plays.",
    accessibility: [
      "Nothing plays until someone presses a tape or the play button.",
      "Every tape is a button with its title. The position in the tape is a real slider that works with the arrow keys.",
      "Screen readers hear the title of each new tape, and a message if a sound can't be played.",
      "For people who prefer less motion, tapes change places at once and the reels don't turn.",
    ],
  },
  textarea: {
    description: "A text field with several lines.",
    accessibility: [
      "Link a label with `id` and `htmlFor`.",
      "Set `aria-invalid` when the value is wrong.",
    ],
  },
  "title-arc": {
    description:
      "A list of titles that turns along an arc beside a picture. The pictures blur into each other as it turns.",
    accessibility: [
      "There is a pause button. The list also waits while the pointer rests on it, while someone uses it with the keyboard, and while it is out of view.",
      "Tab goes to the chosen title. The arrow keys, Home and End choose another one.",
      "While it is paused, screen readers hear each new title.",
      "For people who prefer less motion, it doesn't move on by itself, and the picture changes at once.",
      "The mouse wheel turns the list instead of the page. Set `wheel={false}` on a long page, so people don't get stuck.",
      "Give every picture an `alt`.",
    ],
  },
  toast: {
    description: "Short messages in the corner, sent with a hook.",
    accessibility: [
      "Messages are read out politely, stay while the pointer is on them, and can be dismissed.",
    ],
  },
  toggle: {
    description: "A button that stays on or off.",
    accessibility: [
      "It is a button that says whether it is pressed. Keep its label the same in both states.",
    ],
  },
  "toggle-group": {
    description: "A set of toggles where one or several can be on.",
    accessibility: [
      "Each item is a button that says whether it is pressed.",
      "Name the group with `aria-label`.",
    ],
    composition: `ToggleGroup
├── ToggleGroupItem
├── ToggleGroupItem
└── ToggleGroupItem`,
  },
  tooltip: {
    description: "A short explanation on hover or focus.",
    accessibility: [
      "It shows on hover and on keyboard focus, and Escape hides it.",
      "The text is linked to the control as its description. An icon button still needs its own `aria-label`.",
      "Touch screens don't show it. Don't put anything essential here.",
    ],
    composition: `TooltipProvider
└── Tooltip
    └── Trigger element`,
  },
  trace: {
    description: "The steps something took, in order, with details to open.",
    accessibility: [
      "It is an ordered list, and every step's status is announced.",
      "Steps with details open and close with Enter or Space.",
    ],
    composition: `Trace
└── TraceStep`,
  },
  typography: {
    description: "Headings, text, quotes and a wrapper that styles plain HTML.",
    accessibility: [
      "`level` sets the place in the page outline, and `size` only changes the look.",
      "Don't skip levels when you nest headings.",
    ],
  },
  "wave-player": {
    description: "Plays a sound, shows its shape, and jumps to any moment in it.",
    accessibility: [
      "The bars sit on a real slider. The arrow keys move five seconds, and Home and End go to the start and the end.",
      "Screen readers hear the position as time, such as 12 sec of 1 min 4 sec.",
      "Starting one player pauses the others, so two sounds never mix.",
      "If someone speaks in the sound, put a transcript near the player.",
    ],
  },
  "word-flock": {
    description: "Words made of tiny birds that keep taking off, circling and landing again.",
    accessibility: [
      "The words are real text under the birds. Screen readers, search and copy get them as usual.",
      "For people who prefer less motion there are no birds, only the words.",
      "Birds keep moving by themselves. Use `idle={0}` where people need to read or concentrate.",
      'To have new words read out, put them inside an element with `role="status"`.',
    ],
  },
  workflow: {
    description: "Steps that depend on each other, with lines that show what comes next.",
    accessibility: [
      "It is an ordered list. Each step says its status, and which steps it comes after.",
      "Every status has its own icon, so colour isn't the only sign.",
      "People who prefer less motion see the lines without movement.",
    ],
  },
  "world-map": {
    description: "A world of dots, with places, lines between them, and day and night.",
    accessibility: [
      "`label` says what the map shows. The places are a list, and the lines are read out as pairs.",
      "On a narrow page the names move to a list under the map, so they stay readable.",
      "People who prefer less motion see the lines without the moving dots.",
    ],
  },
};
