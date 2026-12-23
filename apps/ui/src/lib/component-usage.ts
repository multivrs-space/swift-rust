import PROPS from "./component-props.json";

export interface ComponentUsage {
  /** When to pick it, and what to use otherwise. */
  when: string;
  code: string;
}

export const COMPONENT_USAGE: Record<string, ComponentUsage> = {
  accordion: {
    when: "Use it for a list of topics where most people need only one or two, such as common questions. For a single section, use a Collapsible. For content everyone needs, just show it.",
    code: `<Accordion>
  <AccordionItem value="price">
    <AccordionTrigger>What does it cost?</AccordionTrigger>
    <AccordionContent>It is free.</AccordionContent>
  </AccordionItem>
</Accordion>`,
  },
  alert: {
    when: "Use it for news that belongs to the page, such as a payment that failed. For a short confirmation that goes away by itself, use Sonner. For a side note in text, use a Callout.",
    code: `<Alert variant="warning">
  <AlertTitle>Your card expires soon</AlertTitle>
  <AlertDescription>Add a new one before 1 March.</AlertDescription>
</Alert>`,
  },
  "alert-dialog": {
    when: "Use it before something that can't be undone, such as deleting an account. When it can be undone, do it at once and offer Undo in a toast. For a form or details, use a Dialog.",
    code: `<AlertDialog>
  <AlertDialogTrigger>Delete</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogTitle>Delete this project?</AlertDialogTitle>
    <AlertDialogDescription>You can't get it back.</AlertDialogDescription>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep it</AlertDialogCancel>
      <AlertDialogAction>Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
  },
  "aspect-ratio": {
    when: "Use it when pictures or videos arrive in different shapes, or load late and make the page jump. `ratio` is the width divided by the height.",
    code: `<AspectRatio ratio={16 / 9}>
  <img src="/harbour.jpg" alt="The harbour" className="size-full object-cover" />
</AspectRatio>`,
  },
  attachment: {
    when: "Use it to show a file that is already chosen. To let people choose one, use a File Upload and list the result with this.",
    code: `<Attachment name="invoice.pdf" detail="84 KB" href="/invoice.pdf" />`,
  },
  avatar: {
    when: "Use it wherever a person or team appears. Always add a fallback: it shows while the picture loads, and stays if there is none.",
    code: `<Avatar>
  <AvatarImage src="/ada.jpg" alt="Ada Obi" />
  <AvatarFallback>AO</AvatarFallback>
</Avatar>`,
  },
  "bad-signal": {
    when: "Use it for one title with some attitude: an event, a game, a page that is lost. It moves all the time, so keep it to one per page and away from text people need to read.",
    code: `<BadSignal as="h1" className="text-7xl font-semibold">
  Channel 7 after dark
</BadSignal>`,
  },
  badge: {
    when: "Use it for a word or a number that describes the thing beside it. It isn't a button. For something people press, use a small Button or a Toggle.",
    code: `<Badge variant="success">Paid</Badge>`,
  },
  "bank-card": {
    when: "Use it to show someone a card they already have, in a wallet or an account. It isn't a form. It only ever shows the last four digits, so don't send the whole number to the page.",
    code: `<BankCard
  bank="Harbour Bank"
  last4="4182"
  holder="Ada Okafor"
  expires="08/29"
/>`,
  },
  billboard: {
    when: "Use it for two to five short messages with the same weight, such as an event, a place and a date. Keep each one to a few words, because the longest one sets the size of the board.",
    code: `<Billboard
  as="h2"
  posters={[
    "Night market",
    { text: "Every Friday", background: "#0f766e", color: "#ffffff" },
  ]}
/>`,
  },
  breadcrumb: {
    when: "Use it on pages that sit two or more levels deep. It shows where a page belongs, not the pages someone has visited. `BreadcrumbPage` goes beside the items, not inside one.",
    code: `<Breadcrumb>
  <BreadcrumbItem>
    <BreadcrumbLink href="/">Home</BreadcrumbLink>
  </BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbPage>Orders</BreadcrumbPage>
</Breadcrumb>`,
  },
  "browser-frame": {
    when: "Use it to show a website on a page about that website. A link inside opens the page with the same `path`. The pages can use container sizes such as `@lg:grid-cols-3`, so they fit the frame and not the screen.",
    code: `<BrowserFrame host="bakery.com">
  <BrowserPage path="/">
    <a href="/menu">See the menu</a>
  </BrowserPage>
  <BrowserPage path="/menu">Rye, spelt and sourdough</BrowserPage>
</BrowserFrame>`,
  },
  bubble: {
    when: "Use it for the text of a chat message. Wrap it in a Message to add the name, picture and time.",
    code: `<Bubble side="end">On my way!</Bubble>`,
  },
  button: {
    when: "Use it for something that happens on the page: save, send, open. To go to another page, use a Link Button. Give each screen one `default` button and make the others quieter.",
    code: `<Button onClick={save}>Save</Button>`,
  },
  "button-group": {
    when: "Use it for two to five actions that belong together. To choose one of several values, use a Toggle Group.",
    code: `<ButtonGroup aria-label="Zoom">
  <Button variant="outline">Out</Button>
  <Button variant="outline">In</Button>
</ButtonGroup>`,
  },
  calendar: {
    when: "Use it when the date is the main thing on the page, such as a booking. In a form, a Date Picker takes less room. For a date of birth, plain inputs are faster.",
    code: `<Calendar value={date} onChange={setDate} />`,
  },
  callout: {
    when: "Use it in articles and guides, for a tip or a warning that is always there. For something that has just happened, use an Alert.",
    code: `<Callout tone="info">You can change this later.</Callout>`,
  },
  card: {
    when: "Use it to hold things that belong together, such as one product or one number. Leave out the parts you don't need. Not everything needs a card: space and a heading often do the job.",
    code: `<Card>
  <CardHeader>
    <CardTitle>Storage</CardTitle>
    <CardDescription>12 of 20 GB used</CardDescription>
  </CardHeader>
  <CardContent>Photos take up the most room.</CardContent>
</Card>`,
  },
  "card-fan": {
    when: "Use it for three to seven things that belong together, where a little surprise is welcome: photos, recipes, plans. Don't hide anything people must see, because a closed pile shows only the top card.",
    code: `<CardFan label="Breads we teach">
  <FanCard href="/rye">Rye</FanCard>
  <FanCard href="/spelt">Spelt</FanCard>
  <FanCard href="/sourdough">Sourdough</FanCard>
</CardFan>`,
  },
  carousel: {
    when: "Use it for pictures people browse for pleasure. Many never go past the first one, so don't put anything important further on.",
    code: `<Carousel aria-label="Rooms">
  <CarouselItem>Kitchen</CarouselItem>
  <CarouselItem>Garden</CarouselItem>
</Carousel>`,
  },
  chart: {
    when: "Use `type` to pick a chart and `variant` for its look. Lines show change over time, bars compare things, and a pie shows parts of a whole. The Charts page shows them all.",
    code: `<Chart
  type="bar"
  label="Orders by month"
  data={[
    { month: "Jan", orders: 32 },
    { month: "Feb", orders: 41 },
  ]}
  x="month"
  series={["orders"]}
/>`,
  },
  checkbox: {
    when: "Use it when someone can pick several, or agrees to something that is sent with a form. For a setting that changes at once, use a Switch. To pick exactly one, use a Radio Group.",
    code: `<Label>
  <Checkbox name="news" /> Send me news
</Label>`,
  },
  code: {
    when: "Use it for the name of a file, key or command inside a sentence. For several lines of code, use a Code Block.",
    code: `<p>
  Run <Code>bun dev</Code> to begin.
</p>`,
  },
  "code-block": {
    when: "Use it for code people read or copy. `language` decides the colours, and the copy button is built in.",
    code: `<CodeBlock language="ts" filename="add.ts" code="export const add = (a, b) => a + b;" />`,
  },
  "code-steps": {
    when: "Use it to teach a change: a tutorial, a new feature, or before and after. Change one thing in each step. For code that stays the same, use a Code Block.",
    code: `<CodeSteps
  filename="add.ts"
  steps={[
    { title: "Add two numbers", code: "const add = (a, b) => a + b;" },
    { title: "Say what they are", code: "const add = (a: number, b: number) => a + b;" },
  ]}
/>`,
  },
  collapsible: {
    when: "Use it to hide one thing that few people need, such as advanced settings. For several in a row, use an Accordion.",
    code: `<Collapsible>
  <CollapsibleTrigger>Advanced</CollapsibleTrigger>
  <CollapsibleContent>Extra settings go here.</CollapsibleContent>
</Collapsible>`,
  },
  combobox: {
    when: "Use it when the list is too long to scan, from about fifteen choices. For fewer, use a Select. For two to five, a Radio Group shows them all at once.",
    code: `<Combobox
  label="Country"
  options={[
    { value: "ng", label: "Nigeria" },
    { value: "no", label: "Norway" },
  ]}
  onValueChange={setCountry}
/>`,
  },
  command: {
    when: "Use it to let people search for actions and pages from the keyboard. Put it in a Dialog and open it with a shortcut.",
    code: `<Command
  items={[
    { id: "new", label: "New document" },
    { id: "settings", label: "Settings" },
  ]}
  onSelect={(item) => run(item.id)}
/>`,
  },
  "context-menu": {
    when: "Use it as a shortcut for people who know it is there. Nothing on the page shows that it exists, so offer the same actions somewhere visible, such as in a Dropdown Menu.",
    code: `<ContextMenu>
  <ContextMenuTrigger>Right-click here</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Rename</ContextMenuItem>
    <ContextMenuItem>Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
  },
  "data-table": {
    when: "Use it when people sort and compare rows. It takes the rows and a list of columns. For a small table that never changes, use a Table.",
    code: `<DataTable
  columns={[
    { key: "name", header: "Name", sortable: true },
    { key: "city", header: "City" },
  ]}
  data={[{ name: "Ada", city: "Lagos" }]}
/>`,
  },
  "date-picker": {
    when: "Use it for a date near today, such as a delivery. To keep the month in view, use a Calendar. For a date of birth, plain inputs are faster.",
    code: `<DatePicker value={date} onChange={setDate} />`,
  },
  dialog: {
    when: "Use it for a short task that must finish before the page goes on. For a long form, use a Sheet or its own page. To confirm something serious, use an Alert Dialog.",
    code: `<Dialog>
  <DialogTrigger>Rename</DialogTrigger>
  <DialogContent>
    <DialogTitle>Rename the file</DialogTitle>
    <DialogDescription>Links to it keep working.</DialogDescription>
    <DialogFooter>
      <DialogClose>Done</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
  },
  direction: {
    when: "Use it around the app when it is shown in Arabic, Hebrew or another language read from right to left.",
    code: `<DirectionProvider dir="rtl">
  <p>مرحبا</p>
</DirectionProvider>`,
  },
  dock: {
    when: "Use it for three to five tools people need often, such as a timer, a note or a color. Put it in a fixed box at the bottom of the page. The panel grows over the page and moves nothing. For the main links of a site, use a Navbar.",
    code: `<div className="pointer-events-none fixed inset-x-4 bottom-4 z-40">
  <Dock label="Tools">
    <DockItem label="Home" href="/" icon={homeIcon} />
    <DockItem label="Leave a note" icon={noteIcon}>
      <textarea aria-label="Your note" />
      <button type="button" data-dock-close="">Save note</button>
    </DockItem>
  </Dock>
</div>`,
  },
  "dot-field": {
    when: "Use it behind a short heading, at the top of a page or in an empty area. One on a page is enough. Give it a height, because it only grows as tall as what is inside.",
    code: `<DotField className="h-96">
  <h1>Tide times for every harbour</h1>
</DotField>`,
  },
  drawer: {
    when: "Use it on phones, for a few actions near the thumb. On a wide screen, a Dialog or a Sheet fits better.",
    code: `<Drawer>
  <DrawerTrigger>Options</DrawerTrigger>
  <DrawerContent>
    <DrawerTitle>Options</DrawerTitle>
    <DrawerDescription>Choose what to do with this photo.</DrawerDescription>
    <DrawerClose>Close</DrawerClose>
  </DrawerContent>
</Drawer>`,
  },
  "dropdown-menu": {
    when: "Use it for a list of actions behind one button. To choose a value in a form, use a Select. For anything other than a list, use a Popover.",
    code: `<DropdownMenu>
  <DropdownMenuTrigger>More</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={copy}>Copy</DropdownMenuItem>
    <DropdownMenuItem onClick={remove}>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
  },
  empty: {
    when: "Use it where a list would be, when there is nothing in it. Say why it is empty and give one way to begin.",
    code: `<Empty>
  <EmptyTitle>No invoices yet</EmptyTitle>
  <EmptyDescription>The first one appears here once you send it.</EmptyDescription>
</Empty>`,
  },
  field: {
    when: "Use it around every control in a form. It joins the label, the help and the mistake to the control, so you don't write any ids.",
    code: `<Field>
  <FieldLabel>Email</FieldLabel>
  <Input type="email" name="email" />
  <FieldDescription>We only use it to sign you in.</FieldDescription>
</Field>`,
  },
  "file-upload": {
    when: "Use it to let people drop or choose files. It checks their type and size and hands them to you; sending them to your server is up to you.",
    code: `<FileUpload accept="image/*" maxSize={5_000_000} onFiles={upload} />`,
  },
  "foggy-window": {
    when: "Use it for a quiet, personal moment, such as the top of a page about winter, a hotel or a café. Give it one to four short messages, in big, bold letters.",
    code: `<FoggyWindow
  as="h2"
  words={["Stay in tonight", "Soup is on"]}
  className="min-h-80"
/>`,
  },
  form: {
    when: "Use it for a plain form of labels, controls and mistakes. For more say over the layout of each row, use a Field.",
    code: `<Form action="/api/join">
  <FormField label="Name">
    <Input name="name" required />
  </FormField>
  <Button type="submit">Join</Button>
</Form>`,
  },
  "golden-seams": {
    when: "Use it for one or two words with some weight, such as the name of a pottery studio, a repair service or a story about starting again. It needs big, very bold letters, so there is room for the gold.",
    code: `<GoldenSeams as="h1" className="text-8xl font-black">
  Mended
</GoldenSeams>`,
  },
  "hover-card": {
    when: "Use it for a look at what is behind a link. It doesn't open on a touch screen, so put nothing in it that people can't find elsewhere.",
    code: `<HoverCard>
  <HoverCardTrigger>@ada</HoverCardTrigger>
  <HoverCardContent>Ada Obi, joined in March.</HoverCardContent>
</HoverCard>`,
  },
  input: {
    when: "Use it for one line of text. Set `type`, so that phones show the right keyboard. For more lines, use a Textarea.",
    code: `<Input type="email" name="email" placeholder="ada@example.com" aria-label="Email" />`,
  },
  "input-group": {
    when: "Use it to put an icon, a unit or a button inside the edge of an input.",
    code: `<InputGroup>
  <InputGroupAddon>£</InputGroupAddon>
  <Input inputMode="decimal" aria-label="Price" />
</InputGroup>`,
  },
  "input-otp": {
    when: "Use it for the short code you send by text or email. People can paste the whole code, and a phone can fill it in from the message.",
    code: `<InputOTP length={6} onComplete={check} />`,
  },
  item: {
    when: "Use it for a row in a list of people, files or settings. For something that stands by itself, use a Card.",
    code: `<Item>
  <ItemMedia>🎧</ItemMedia>
  <ItemContent>
    <ItemTitle>Headphones</ItemTitle>
    <ItemDescription>Connected</ItemDescription>
  </ItemContent>
</Item>`,
  },
  "jelly-letters": {
    when: "Use it for one short, playful word, such as the name of a game, a sweet shop or a page for children. It needs big, very bold letters. Scripts with joined letters, such as Arabic, wobble as whole words.",
    code: `<JellyLetters as="h1" className="text-8xl font-black">
  Wobble
</JellyLetters>`,
  },
  kbd: {
    when: "Use it for the keys someone presses. Use one for each key.",
    code: `<Kbd>Esc</Kbd>`,
  },
  label: {
    when: "Use it for the name of every control. Pressing it moves to the control. In a Field, use `FieldLabel`, which joins the two for you.",
    code: `<Label htmlFor="city">City</Label>
<Input id="city" />`,
  },
  "link-button": {
    when: "Use it when pressing takes someone to another page. It is a real link, so it opens in a new tab and can be copied. For something that happens on the page, use a Button.",
    code: `<LinkButton href="/pricing">See the prices</LinkButton>`,
  },
  marker: {
    when: "Use it between messages in a conversation: for a new day, for someone who joined, or while a reply is on its way.",
    code: `<Marker>Today</Marker>`,
  },
  menubar: {
    when: "Use it in apps that work like a desktop program, such as an editor. For the pages of a website, use a Navbar.",
    code: `<Menubar aria-label="Editor">
  <MenubarMenu value="file" label="File">
    <MenubarItem>New</MenubarItem>
    <MenubarItem>Open</MenubarItem>
  </MenubarMenu>
</Menubar>`,
  },
  message: {
    when: "Use it for one message in a chat, with a Bubble or anything else inside. `side` puts your own messages at the end.",
    code: `<Message author="Lin" time="10:42">
  <Bubble>Did it arrive?</Bubble>
</Message>`,
  },
  "message-scroller": {
    when: "Use it around a conversation that grows. It stays at the newest message, unless someone has scrolled up to read.",
    code: `<MessageScroller className="h-96">
  <Message author="Lin">
    <Bubble>Hello!</Bubble>
  </Message>
</MessageScroller>`,
  },
  "native-select": {
    when: "Use it for a short list, above all on phones, where it opens the list people already know. It works before any JavaScript has loaded.",
    code: `<NativeSelect name="size" aria-label="Size">
  <option value="s">Small</option>
  <option value="m">Medium</option>
</NativeSelect>`,
  },
  navbar: {
    when: "Use it at the top of a website. It marks the current page and turns into a menu button on phones. For an app with many pages, use a Sidebar.",
    code: `<Navbar
  brand="Harbour"
  links={[
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
  ]}
/>`,
  },
  "navigation-menu": {
    when: "Use it to build a menu of links your own way. For a finished header, use a Navbar.",
    code: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem value="shop">
      <NavigationMenuTrigger>Shop</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink href="/shoes">Shoes</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
  },
  pagination: {
    when: "Use it for long lists that people come back to, so that each page has a number to remember. Pages count from 1.",
    code: `<Pagination page={page} total={8} onChange={setPage} />`,
  },
  "photo-line": {
    when: "Use it for a set of casual photos: a trip, a team, a wedding. The photos are cut to squares, and six or more look best. For work that needs a name and a careful look, use a Slide Wheel.",
    code: `<PhotoLine
  label="Photos from the trip"
  photos={[
    { title: "The curve", src: "/towers.jpg", alt: "Round towers, seen from below" },
    { title: "Deep breath", src: "/portrait.jpg", alt: "A person smiling" },
  ]}
/>`,
  },
  "photo-tunnel": {
    when: "Use it as the opening of a page, or for a set of photos where the mood matters more than the order. The photos on the walls are cut to squares, and an open one shows in full. Six or more look best.",
    code: `<PhotoTunnel
  label="City photos"
  photos={[
    { title: "The curve", src: "/towers.jpg", alt: "Round towers, seen from below" },
    { title: "Deep breath", src: "/portrait.jpg", alt: "A person smiling" },
  ]}
/>`,
  },
  popover: {
    when: "Use it for a few controls beside the button that opens them, such as filters. For a list of actions, use a Dropdown Menu. For a few words of help, use a Tooltip.",
    code: `<Popover>
  <PopoverTrigger>Filters</PopoverTrigger>
  <PopoverContent aria-label="Filters">
    <Input aria-label="Lowest price" />
  </PopoverContent>
</Popover>`,
  },
  progress: {
    when: "Use it when you know how much is done. When you don't, use a Spinner. While a page loads, use a Skeleton.",
    code: `<Progress value={40} aria-label="Upload" />`,
  },
  questionnaire: {
    when: "Use it to ask a few questions, one at a time, such as when someone joins. When people want to see everything at once, use a Form.",
    code: `<Questionnaire
  questions={[
    {
      id: "role",
      title: "What do you do?",
      options: [
        { value: "design", label: "Design" },
        { value: "code", label: "Code" },
      ],
    },
  ]}
  onComplete={save}
/>`,
  },
  "radio-group": {
    when: "Use it to pick exactly one of two to five choices that are worth comparing. For more, use a Select. For several at once, use Checkboxes.",
    code: `<RadioGroup name="plan" defaultValue="free" aria-label="Plan">
  <RadioGroupItem value="free" label="Free" />
  <RadioGroupItem value="team" label="Team" />
</RadioGroup>`,
  },
  "record-fan": {
    when: "Use it for a small collection people like to browse, such as albums, podcasts or books. Square covers work best, eight or more of them. To play sound with a waveform, use a Wave Player.",
    code: `<RecordFan
  label="Albums"
  items={[
    { title: "Slow Tide", artist: "Roof Garden", src: "/slow-tide.jpg" },
    { title: "Night Bus", artist: "Corner Shop", src: "/night-bus.jpg" },
  ]}
  onPlay={(index, playing) => (playing ? start(index) : stop())}
/>`,
  },
  resizable: {
    when: "Use it when people decide how much room each side gets, such as files beside an editor. It holds two panels.",
    code: `<ResizablePanelGroup className="h-60">
  <ResizablePanel index={0}>Files</ResizablePanel>
  <ResizableHandle label="Resize the file list" />
  <ResizablePanel index={1}>Editor</ResizablePanel>
</ResizablePanelGroup>`,
  },
  "rich-text-editor": {
    when: "Use it when the words need headings, lists or links. For plain text, a Textarea is lighter. Clean the HTML on your server before you show it to others.",
    code: `<RichTextEditor name="story" placeholder="Write something…" aria-label="Story" />`,
  },
  "scratch-off": {
    when: "Use it for a small surprise: a discount, a gift, a result. What is underneath is already in the page, so someone curious can find it. If a prize has to stay secret, load it in `onReveal`.",
    code: `<ScratchOff label="Scratch for your treat">
  <p>A free cinnamon bun</p>
</ScratchOff>`,
  },
  "scroll-area": {
    when: "Use it when one part of the page scrolls by itself. Give it a height, or it grows with what is inside.",
    code: `<ScrollArea className="h-48" aria-label="Changes">
  Long text goes here.
</ScrollArea>`,
  },
  select: {
    when: "Use it to pick one of about five to fifteen choices. For more, use a Combobox, which people can search.",
    code: `<Select name="city" aria-label="City">
  <option value="lagos">Lagos</option>
  <option value="oslo">Oslo</option>
</Select>`,
  },
  separator: {
    when: "Use it between groups that would run together without it. Try more space first.",
    code: `<Separator />`,
  },
  sheet: {
    when: "Use it for details or a longer form beside the page, which stays in view. For a short question, use a Dialog.",
    code: `<Sheet side="right">
  <SheetTrigger>Open cart</SheetTrigger>
  <SheetContent>
    <SheetTitle>Your cart</SheetTitle>
    <SheetDescription>Two items</SheetDescription>
    <SheetClose>Close</SheetClose>
  </SheetContent>
</Sheet>`,
  },
  "shell-session": {
    when: "Use it to show what happens when someone runs a few commands: an install, a release, a fix. Keep it to five steps or fewer. For one command to copy, use a Code Block.",
    code: `<ShellSession
  title="Install"
  steps={[
    { command: "bun install", runs: 800, output: ["31 packages installed"] },
    { command: "bun run dev" },
  ]}
/>`,
  },
  sidebar: {
    when: "Use it in apps with more pages than fit in a row at the top. For a website, use a Navbar.",
    code: `<SidebarProvider>
  <Sidebar>
    <SidebarHeader>Harbour</SidebarHeader>
    <SidebarContent>
      <SidebarItem active>Orders</SidebarItem>
      <SidebarItem>Customers</SidebarItem>
    </SidebarContent>
  </Sidebar>
  <main>
    <SidebarTrigger />
  </main>
</SidebarProvider>`,
  },
  skeleton: {
    when: "Use it while something loads whose shape you know, so that the page doesn't jump. For a short wait inside a button, use a Spinner.",
    code: `<Skeleton className="h-4 w-48" />`,
  },
  "slide-wheel": {
    when: "Use it for a handful of pictures that each have a name, such as projects, places or a year in photos. Wide pictures work best. For pictures people browse quickly, use a Carousel.",
    code: `<SlideWheel
  label="Pictures from this year"
  slides={[
    { title: "Round towers", note: "May", src: "/towers.jpg", alt: "Two round towers" },
    { title: "Deep breath", note: "June", src: "/portrait.jpg", alt: "A person smiling" },
  ]}
/>`,
  },
  slider: {
    when: "Use it when about right is good enough, such as volume. When the exact number matters, use an Input, or both.",
    code: `<Slider aria-label="Volume" min={0} max={100} defaultValue={40} />`,
  },
  sonner: {
    when: "Use it for a short word after an action. Put `Toaster` in your layout once, then call `toast` from anywhere. For news that must stay, use an Alert.",
    code: `<Toaster />
<Button onClick={() => toast("Saved")}>Save</Button>`,
  },
  spinner: {
    when: "Use it for a wait of a second or more when you can't say how long. If you know how far along it is, use a Progress.",
    code: `<Spinner aria-label="Loading" />`,
  },
  stepper: {
    when: "Use it to show how far along someone is in a task with a fixed order, such as a checkout. For parts in any order, use Tabs.",
    code: `<Stepper current={1} steps={[{ title: "Cart" }, { title: "Pay" }, { title: "Done" }]} />`,
  },
  "story-reel": {
    when: "Use it for a few short moments in order: a launch, a place, a recipe. Keep each slide to one idea, and give long text more `seconds`. For pictures people browse freely, use a Carousel.",
    code: `<StoryReel label="A walk through the city" heading="Saturday walk">
  <StorySlide label="Start at the towers">...</StorySlide>
  <StorySlide label="Then look up" seconds={8}>...</StorySlide>
</StoryReel>`,
  },
  switch: {
    when: "Use it for a setting that takes effect at once. If someone has to press Save, use a Checkbox.",
    code: `<Label>
  <Switch defaultChecked /> Dark mode
</Label>`,
  },
  table: {
    when: "Use it for rows that people compare. To let them sort, use a Data Table. For one thing per row, a list of Items is easier on a phone.",
    code: `<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>City</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Ada</TableCell>
      <TableCell>Lagos</TableCell>
    </TableRow>
  </TableBody>
</Table>`,
  },
  tabs: {
    when: "Use it for views of the same thing, when people need one at a time. Don't use it for steps, or for things people want to compare.",
    code: `<Tabs defaultValue="photos">
  <TabsList aria-label="Album">
    <TabsTrigger value="photos">Photos</TabsTrigger>
    <TabsTrigger value="people">People</TabsTrigger>
  </TabsList>
  <TabsContent value="photos">24 photos</TabsContent>
  <TabsContent value="people">Ada and Lin</TabsContent>
</Tabs>`,
  },
  "text-wake": {
    when: "Use it for one big heading or a short line that should feel alive. A press sends out a ring, so it works on phones too. Don't use it for text people need to read closely, or more than once on a page.",
    code: `<TextWake as="h1" className="text-6xl font-semibold">
  The tide comes in twice a day
</TextWake>`,
  },
  "tape-shelf": {
    when: "Use it for a small collection of sounds, up to about ten: a mixtape, demos, short episodes. When one tape ends, the next one goes in. For a single sound, use a Wave Player.",
    code: `<TapeShelf
  label="Tapes for the drive"
  tapes={[
    { title: "Night Bus", by: "Keys and a slow beat", src: "/night-bus.mp3" },
    { title: "Slow Tide", by: "For the end of the day", src: "/slow-tide.mp3" },
  ]}
/>`,
  },
  textarea: {
    when: "Use it for more than one line of plain text. Set `rows` to about the length you expect. For headings and lists, use a Rich Text Editor.",
    code: `<Textarea name="note" rows={4} aria-label="Note" />`,
  },
  "title-arc": {
    when: "Use it for a handful of things that each have a short name and a strong picture, such as projects, places or people. Tall pictures work best. For pictures without names, use a Carousel.",
    code: `<TitleArc
  label="Photo projects"
  items={[
    { title: "Round Towers", note: "Copenhagen", src: "/towers.jpg", alt: "Two round towers" },
    { title: "Deep Breath", note: "The studio", src: "/portrait.jpg", alt: "A person smiling" },
  ]}
/>`,
  },
  toast: {
    when: "Use it when messages belong to one part of the app, inside its `ToastProvider`. To call one function from anywhere, use Sonner.",
    code: `function Save() {
  const { push } = useToast();
  return <Button onClick={() => push("Saved", "success")}>Save</Button>;
}

<ToastProvider>
  <Save />
</ToastProvider>`,
  },
  toggle: {
    when: "Use it for one thing that is on or off, such as bold text. For a setting with a name beside it, use a Switch.",
    code: `<Toggle pressed={bold} onClick={() => setBold(!bold)}>
  Bold
</Toggle>`,
  },
  "toggle-group": {
    when: "Use it to pick a view or a format from two to five short choices, or several with `multiple`. For different panels of content, use Tabs.",
    code: `<ToggleGroup type="single" defaultValue="list" aria-label="View">
  <ToggleGroupItem value="list">List</ToggleGroupItem>
  <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
</ToggleGroup>`,
  },
  tooltip: {
    when: "Use it to name a button that only has an icon. Keep it to a few words, and put nothing in it that people need: it doesn't open on touch screens.",
    code: `<TooltipProvider>
  <Tooltip label="Copy the link">
    <Button size="icon" aria-label="Copy the link">⧉</Button>
  </Tooltip>
</TooltipProvider>`,
  },
  trace: {
    when: "Use it to show what a program or an assistant did, step by step, with the details one press away. For steps a person takes, use a Stepper.",
    code: `<Trace>
  <TraceStep title="Read the file" status="done" meta="0.2 s" />
  <TraceStep title="Write a summary" status="running" />
</Trace>`,
  },
  typography: {
    when: "Use Heading and Text for single pieces, and Prose around a whole article, such as one that comes from Markdown.",
    code: `<Heading level={2}>The harbour</Heading>
<Text variant="lead">Boats leave at six.</Text>`,
  },
  "wave-player": {
    when: "Use it for a sound people listen to with care: a voice note, a song, an interview. The browser reads the whole file to draw the bars, so for sounds longer than a few minutes, pass `peaks`.",
    code: `<WavePlayer
  src="/sounds/harbour-morning.mp3"
  title="Harbour Morning"
/>`,
  },
  "word-flock": {
    when: "Use it for one or two big words, such as a name or a greeting at the top of a page. Below about 48 pixels the birds have too little room to form clear letters. Keep it to one per page.",
    code: `<WordFlock as="h1" className="text-8xl font-bold">
  Starlings
</WordFlock>`,
  },
  workflow: {
    when: "Use it when some steps run side by side or wait for each other: a build, an order, an import. For steps in a single line that someone fills in, use a Stepper.",
    code: `<Workflow
  steps={[
    { id: "build", title: "Build", status: "done" },
    { id: "test", title: "Test", status: "running", needs: ["build"] },
    { id: "release", title: "Release", needs: ["test"] },
  ]}
/>`,
  },
  "world-map": {
    when: "Use it to show where things are or how they are connected: offices, shops, servers, deliveries. Up to about ten places stay readable. It isn't a street map, so don't use it for directions.",
    code: `<WorldMap
  label="Our offices"
  places={[
    { name: "Lagos", at: [6.52, 3.38] },
    { name: "London", at: [51.51, -0.13] },
  ]}
  links={[["Lagos", "London"]]}
/>`,
  },
};

const OWNERS: Record<string, string> = { toast: "sonner", Toaster: "sonner", useToast: "toast" };
for (const [slug, parts] of Object.entries(PROPS)) {
  for (const part of parts) OWNERS[part.name] ??= slug;
}

/** The code with the imports it needs above it. */
export function usageCode(slug: string): string {
  const usage = COMPONENT_USAGE[slug];
  if (!usage) return "";
  const own = new Set(
    (PROPS as Record<string, { name: string }[]>)[slug]?.map((part) => part.name),
  );
  const used = new Set(
    [...usage.code.matchAll(/<([A-Z]\w+)|\b(useToast|toast)\(/g)].map(
      ([, tag, call]) => tag ?? call,
    ),
  );
  const files = new Map<string, string[]>([[slug, []]]);
  for (const name of [...used].sort()) {
    const from = own.has(name as string) ? slug : OWNERS[name as string];
    if (from) files.set(from, [...(files.get(from) ?? []), name as string]);
  }
  const imports = [...files].map(([from, names]) => {
    const line = `import { ${names.join(", ")} } from "@/components/ui/${from}";`;
    if (line.length <= 90) return line;
    return `import {\n${names.map((name) => `  ${name},`).join("\n")}\n} from "@/components/ui/${from}";`;
  });
  return `${imports.join("\n")}\n\n${usage.code}`;
}
