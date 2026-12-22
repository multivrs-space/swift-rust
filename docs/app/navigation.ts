export interface NavItem {
  href: string;
  title: string;
  /** A shorter name for the sidebar. */
  label?: string;
  description: string;
  /** More words that should find this page. */
  keywords?: string;
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  groups: { title: string; items: NavItem[] }[];
}

function item(href: string, title: string, description: string, more?: Partial<NavItem>): NavItem {
  return { href: href ? `/docs/${href}` : "/docs", title, description, ...more };
}

export const CHAPTERS: Chapter[] = [
  {
    id: "learn",
    title: "Learn",
    description: "Start here. Read in order, and you will know everything a normal app needs.",
    groups: [
      {
        title: "First steps",
        items: [
          item(
            "",
            "What is Swift Rust?",
            "A React framework that runs on Bun. This page explains what it does for you, and what you need to know first.",
            { label: "What it is", keywords: "introduction overview bun react" },
          ),
          item(
            "getting-started/installation",
            "Install Swift Rust",
            "Create an app and open it in your browser.",
            { label: "Install", keywords: "setup create new project starter bun" },
          ),
          item(
            "getting-started/tutorial",
            "Build your first app",
            "Make a small guestbook, from an empty page to a finished build. It takes about twenty minutes.",
            { label: "Tutorial: a guestbook", keywords: "tutorial guestbook beginner example" },
          ),
          item(
            "getting-started/project-structure",
            "What each folder is for",
            "A tour of a new project, so you know where to put things.",
            { label: "Project folders", keywords: "structure files src app public lib" },
          ),
        ],
      },
      {
        title: "Pages",
        items: [
          item(
            "getting-started/layouts-and-pages",
            "Pages and layouts",
            "A folder becomes an address, a page fills it, and a layout wraps everything beneath it.",
            { keywords: "routing route nested root layout" },
          ),
          item(
            "getting-started/dynamic-pages",
            "One page for many addresses",
            "Use a folder name in square brackets to show any post, product or profile with one file.",
            { label: "Dynamic pages", keywords: "params slug catch-all generateStaticParams dynamic" },
          ),
          item(
            "getting-started/links-and-navigation",
            "Links and navigation",
            "Move between pages without a full reload, mark the current page, and go somewhere from code.",
            { keywords: "Link useRouter prefetch active" },
          ),
          item(
            "getting-started/rendering-modes",
            "When a page is made",
            "Once when you build, or again for every visitor. Choosing well is the most useful thing to learn here.",
            { label: "When pages are made", keywords: "rendering static ssr use bun request time" },
          ),
          item(
            "getting-started/interactivity",
            "Add buttons and other interaction",
            "Pages are plain HTML. Mark the parts that need JavaScript in the browser.",
            { label: "Interaction", keywords: "use client component state hydration island browser" },
          ),
        ],
      },
      {
        title: "Data",
        items: [
          item(
            "getting-started/data-fetching",
            "Get data for a page",
            "Load it on the server, before the page is sent.",
            { label: "Reading data", keywords: "fetch loader async await database" },
          ),
          item(
            "guides/forms",
            "Save what people send",
            "Handle a form with one file beside the page. It works even without JavaScript.",
            { label: "Forms", keywords: "action formdata mutation post submit validation" },
          ),
        ],
      },
      {
        title: "Looks",
        items: [
          item(
            "getting-started/styling",
            "Style your pages",
            "Use Tailwind CSS, ordinary CSS files, or CSS Modules.",
            { label: "Styling", keywords: "tailwind css modules theme dark" },
          ),
          item(
            "getting-started/images",
            "Show images well",
            "Keep the page still while photos load, and show a blurred preview first.",
            { label: "Images", keywords: "image blur placeholder srcset responsive" },
          ),
          item(
            "getting-started/fonts",
            "Use any font",
            "Google fonts are downloaded for you and served from your own site.",
            { label: "Fonts", keywords: "google local font variable" },
          ),
        ],
      },
      {
        title: "Going live",
        items: [
          item(
            "getting-started/deploying",
            "Put your app online",
            "One command makes a folder you can host.",
            { label: "Deploying", keywords: "deploy build production multivrs vercel hosting" },
          ),
        ],
      },
    ],
  },
  {
    id: "guides",
    title: "Guides",
    description: "How to do one particular thing. Open the one you need.",
    groups: [
      {
        title: "People and access",
        items: [
          item(
            "guides/auth",
            "Let people sign in",
            "Add sign-in with your own sessions or with Multivrs Auth, and keep some pages private.",
            { label: "Sign-in", keywords: "authentication auth session cookie login guard password" },
          ),
          item(
            "guides/protect-pages",
            "Keep pages private",
            "Check who is visiting before a page is made, for one page or a whole folder.",
            { label: "Private pages", keywords: "guard authorization roles protect redirect" },
          ),
          item(
            "guides/cookies-and-headers",
            "Read and set cookies",
            "Where cookies and headers are available, and the one place to set them.",
            { label: "Cookies and headers", keywords: "cookie header request set-cookie" },
          ),
        ],
      },
      {
        title: "Data",
        items: [
          item(
            "guides/database",
            "Use a database",
            "Connect once, keep queries in one folder, and call them from any page.",
            { label: "Databases", keywords: "sqlite postgres sql drizzle prisma database" },
          ),
          item(
            "guides/search-params",
            "Search, filters and page numbers",
            "Keep them in the address, so people can share and bookmark what they see.",
            { label: "Search and filters", keywords: "searchParams query schema pagination zod" },
          ),
          item(
            "guides/api-routes",
            "Make an API",
            "Answer requests with JSON, files, or anything else.",
            { label: "API routes", keywords: "route handler json rest endpoint webhook" },
          ),
          item(
            "guides/server-actions",
            "Call the server from a component",
            "Run a server function from the browser as if it were in the same file.",
            { label: "Server actions", keywords: "use server action useActionState" },
          ),
          item(
            "guides/caching-and-ppr",
            "Remember slow work",
            "Keep a result and reuse it until it changes.",
            { label: "Caching", keywords: "cache revalidate tag cache-control ttl" },
          ),
          item(
            "guides/streaming",
            "Send updates as they happen",
            "Stream progress, logs or generated text to an open page.",
            { label: "Live updates", keywords: "stream sse server-sent events eventsource" },
          ),
        ],
      },
      {
        title: "Content",
        items: [
          item(
            "guides/metadata",
            "Titles, previews and search engines",
            "Set the page title, the picture people see when they share a link, and what search engines may read.",
            { label: "Titles and SEO", keywords: "metadata seo open graph og image sitemap robots json-ld" },
          ),
          item(
            "guides/languages",
            "More than one language",
            "Choose a language for each visitor and show the right words.",
            { label: "Languages", keywords: "i18n locale translation internationalization" },
          ),
          item(
            "getting-started/videos",
            "Show videos",
            "Play your own files, YouTube and Vimeo with one component.",
            { label: "Videos", keywords: "video youtube vimeo captions lightbox background" },
          ),
          item(
            "getting-started/pdfs",
            "Show and make PDFs",
            "Put a PDF viewer in a page, or answer a request with a new PDF.",
            { label: "PDFs", keywords: "pdf viewer invoice document" },
          ),
          item(
            "guides/scripts",
            "Add analytics and other scripts",
            "Load a third-party script without holding up the page.",
            { label: "Scripts", keywords: "script analytics third-party tag manager" },
          ),
        ],
      },
      {
        title: "Page behaviour",
        items: [
          item(
            "guides/error-handling",
            "When something goes wrong",
            "Show a useful page when something is missing or fails.",
            { label: "Errors and 404s", keywords: "not-found 404 500 error notFound redirect" },
          ),
          item(
            "guides/page-transitions",
            "Prefetching and transitions",
            "Make moving between pages feel instant, and animate the change.",
            { label: "Transitions", keywords: "prefetch pending view transition animation" },
          ),
          item(
            "guides/side-by-side",
            "Two pages in one layout",
            "Show a panel or dialog that has its own address beside the main page.",
            { label: "Parallel pages", keywords: "parallel routes slots modal panel @slot" },
          ),
        ],
      },
      {
        title: "Running it",
        items: [
          item(
            "guides/environment-variables",
            "Keys and settings",
            "Keep secrets out of your code, and choose what the browser may see.",
            { label: "Environment variables", keywords: "env secret SWIFT_RUST_PUBLIC dotenv" },
          ),
          item(
            "guides/testing",
            "Test your app",
            "Check functions with Bun's test runner, and whole pages by asking the server for them.",
            { label: "Testing", keywords: "bun test playwright unit end-to-end" },
          ),
          item(
            "guides/single-binary-deploy",
            "Run it on your own server",
            "Start the build with Bun, Docker or systemd.",
            { label: "Your own server", keywords: "docker systemd vps self-host caddy nginx" },
          ),
          item(
            "guides/migrating-from-nextjs",
            "Move from Next.js",
            "What stays the same, what to rename, and what works differently.",
            { label: "Moving from Next.js", keywords: "next migrate app router" },
          ),
          item(
            "guides/troubleshooting",
            "Fix common problems",
            "Find what you are seeing, and what to do about it.",
            { label: "Troubleshooting", keywords: "problem fix help faq error not working" },
          ),
        ],
      },
    ],
  },
  {
    id: "reference",
    title: "Reference",
    description: "Every file name, function, option and command, for looking things up.",
    groups: [
      {
        title: "Files",
        items: [
          item(
            "routing/file-conventions",
            "Every file name",
            "The names Swift Rust looks for inside `app`, and the order they run in.",
            { label: "All file names", keywords: "conventions special files order pipeline" },
          ),
          item(
            "routing/folder-names",
            "Folder names",
            "Brackets, parentheses, underscores and at signs, and what each does to the address.",
            { keywords: "dynamic catch-all group private slot segments" },
          ),
          item(
            "routing/page",
            "page.tsx",
            "What people see at an address.",
            { keywords: "params searchParams generateStaticParams metadata" },
          ),
          item(
            "routing/layout",
            "layout.tsx and template.tsx",
            "What stays around the page.",
            { label: "layout.tsx, template.tsx", keywords: "layout template shell root" },
          ),
          item("routing/loading", "loading.tsx", "What people see while a page is being made.", {
            keywords: "suspense placeholder skeleton spinner streaming slow",
          }),
          item("routing/error", "error.tsx", "What people see when a page breaks.", {
            keywords: "error boundary reset digest 500 global-error",
          }),
          item("routing/not-found", "not-found.tsx", "What people see when nothing matches.", {
            keywords: "404",
          }),
          item("routing/loader", "loader.ts", "Gets a page's data from the request.", {
            keywords: "data useLoaderData LoaderContext",
          }),
          item("routing/action", "action.ts", "Handles a form posted to a page.", {
            keywords: "form post useActionData ActionContext",
          }),
          item("routing/guard", "guard.ts", "Decides who may open a page.", {
            keywords: "auth use guard autoApplyGuard",
          }),
          item("routing/proxy", "proxy.ts", "Runs before several pages at once.", {
            keywords: "middleware matcher redirect",
          }),
          item("routing/route", "route.ts", "Answers requests with something other than a page.", {
            keywords: "api handler GET POST RouteHandler",
          }),
          item("routing/rpc-and-stream", "rpc.ts and stream.ts", "Ready-made shapes for small APIs and live data.", {
            keywords: "procedures sse streaming",
          }),
          item(
            "routing/more-files",
            "schema, state, seo and more",
            "Six small files that each add one thing to a page.",
            { keywords: "zod validation hydration json-ld cache-control revalidate config headers variant a/b test" },
          ),
          item(
            "routing/site-files",
            "Files for the whole site",
            "robots, sitemap, manifest, language, prefetching, transitions and start-up code.",
            { label: "Site-wide files", keywords: "robots sitemap manifest pwa i18n prefetch pending transition instrumentation" },
          ),
        ],
      },
      {
        title: "Components",
        items: [
          item("api-reference/components/link", "Link", "Goes to another page without a full reload.", {
            keywords: "anchor navigation prefetch replace scroll",
          }),
          item("api-reference/components/image", "Image", "A picture that keeps its space and loads when needed.", {
            keywords: "img blur loader priority sizes",
          }),
          item("api-reference/components/video", "Video", "Plays files, YouTube and Vimeo.", {
            keywords: "BackgroundVideo VideoLightbox VideoError captions",
          }),
          item("api-reference/components/pdf", "Pdf", "Shows a PDF with page and zoom controls.", {
            keywords: "PdfError viewer pdfjs",
          }),
          item("api-reference/components/script", "Script", "Writes a script tag.", {
            keywords: "inline external analytics",
          }),
          item("api-reference/components/head", "Head", "Adds tags that metadata does not cover.", {
            keywords: "Title Meta Style head",
          }),
          item("api-reference/components/safe-html", "SafeHtml", "Shows HTML that you wrote yourself.", {
            keywords: "dangerouslySetInnerHTML html sanitize",
          }),
        ],
      },
      {
        title: "Functions",
        items: [
          item("api-reference/router", "Page control functions", "redirect, notFound and friends.", {
            keywords: "redirect permanentRedirect notFound unauthorized forbidden router",
          }),
          item("api-reference/hooks", "Hooks", "Read the address, the data and the form result from a component.", {
            keywords: "useRouter usePathname useParams useSearchParams useLoaderData useActionData",
          }),
          item("api-reference/request", "The request (ctx)", "What loaders, actions, guards and proxies are given.", {
            keywords: "RouteRequest LoaderContext cookies headers locals context",
          }),
          item("api-reference/cache", "cache and revalidateTag", "Keep results and clear them.", {
            keywords: "cache revalidatePath clearCache",
          }),
          item("api-reference/metadata", "metadata fields", "Every field you can set for the page's head.", {
            keywords: "generateMetadata viewport openGraph twitter icons robots",
          }),
          item("api-reference/components/font", "Font functions", "Options for Google fonts and your own files.", {
            keywords: "localFont google subsets weight variable",
          }),
        ],
      },
      {
        title: "Project",
        items: [
          item("api-reference/cli", "Commands", "Create, run, build, and add components.", {
            keywords: "cli dev build port target create-swift-rust flags",
          }),
          item("api-reference/config", "swift-rust.config.json", "The settings file.", {
            keywords: "configuration target autoApplyGuard",
          }),
          item("api-reference/build-output", "What the build writes", "Every file in `dist`, and how a server uses it.", {
            keywords: "dist static server.mjs manifest multivrs-build.json",
          }),
          item("api-reference/errors", "Error codes", "The SR codes you see in the terminal, and what each means.", {
            keywords: "SR0001 diagnostics error code",
          }),
          item("api-reference/limits", "What doesn't work yet", "Known gaps, so that you can plan around them.", {
            keywords: "limitations known issues not supported loading suspense streaming",
          }),
          item("api-reference/glossary", "Words we use", "Short meanings for the terms in these docs.", {
            keywords: "glossary terms dictionary definitions",
          }),
        ],
      },
    ],
  },
];

export const PAGES: NavItem[] = CHAPTERS.flatMap((chapter) =>
  chapter.groups.flatMap((group) => group.items),
);

export const pageAt = (href: string) => PAGES.find((page) => page.href === href);

/** The chapter a page is in. Pages outside the list, such as error codes, are reference. */
export function chapterOf(href: string): Chapter {
  const found = CHAPTERS.find((chapter) =>
    chapter.groups.some((group) => group.items.some((page) => page.href === href)),
  );
  return found ?? (CHAPTERS.at(-1) as Chapter);
}
