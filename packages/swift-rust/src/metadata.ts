// Types for route metadata: the `metadata` / `generateMetadata` and `viewport` /
// `generateViewport` exports of layouts and pages, and the robots.ts /
// sitemap.ts / manifest.ts metadata routes. Shapes follow Next.js.

type Url = string | URL;

export type TemplateString = string | { default: string; template?: string } | { absolute: string };

export type Author = { name?: string; url?: Url };

export type Icon = Url | IconDescriptor;
export type IconDescriptor = {
  url: Url;
  type?: string;
  sizes?: string;
  color?: string;
  rel?: string;
  media?: string;
  fetchPriority?: "high" | "low" | "auto";
};
export type Icons = {
  icon?: Icon | Icon[];
  shortcut?: Icon | Icon[];
  apple?: Icon | Icon[];
  other?: IconDescriptor | IconDescriptor[];
};

export type AlternateLinkDescriptor = Url | { url: Url; title?: string };
export type AlternateURLs = {
  canonical?: null | AlternateLinkDescriptor;
  languages?: Record<string, null | Url | Array<{ url: Url; title?: string }>>;
  media?: Record<string, null | Url | Array<{ url: Url; title?: string }>>;
  types?: Record<string, null | Url | Array<{ url: Url; title?: string }>>;
};

type RobotsDirectives = {
  index?: boolean;
  follow?: boolean;
  noarchive?: boolean;
  nosnippet?: boolean;
  noimageindex?: boolean;
  nocache?: boolean;
  notranslate?: boolean;
  indexifembedded?: boolean;
  nositelinkssearchbox?: boolean;
  unavailable_after?: string;
  "max-video-preview"?: number | string;
  "max-image-preview"?: "none" | "standard" | "large";
  "max-snippet"?: number;
};
export type Robots = RobotsDirectives & { googleBot?: string | RobotsDirectives };

export type OGImageDescriptor = {
  url: Url;
  secureUrl?: Url;
  alt?: string;
  type?: string;
  width?: string | number;
  height?: string | number;
};
export type OGImage = Url | OGImageDescriptor;
export type OGVideo =
  | Url
  | { url: Url; secureUrl?: Url; type?: string; width?: string | number; height?: string | number };
export type OGAudio = Url | { url: Url; secureUrl?: Url; type?: string };

export type OpenGraph = {
  determiner?: "a" | "an" | "the" | "auto" | "";
  title?: TemplateString;
  description?: string;
  emails?: string | string[];
  phoneNumbers?: string | string[];
  faxNumbers?: string | string[];
  siteName?: string;
  locale?: string;
  alternateLocale?: string | string[];
  images?: OGImage | OGImage[];
  audio?: OGAudio | OGAudio[];
  videos?: OGVideo | OGVideo[];
  url?: Url;
  countryName?: string;
  ttl?: number;
  type?: "website" | "article" | "book" | "profile" | (string & {});
  // type: "article"
  publishedTime?: string;
  modifiedTime?: string;
  expirationTime?: string;
  authors?: null | Url | Url[];
  section?: string;
  tags?: string | string[];
  // type: "book"
  isbn?: string;
  releaseDate?: string;
  // type: "profile"
  firstName?: string;
  lastName?: string;
  username?: string;
  gender?: string;
};

export type TwitterImage =
  | Url
  | {
      url: Url;
      alt?: string;
      secureUrl?: Url;
      type?: string;
      width?: string | number;
      height?: string | number;
    };
export type Twitter = {
  card?: "summary" | "summary_large_image" | "player" | "app";
  site?: string;
  siteId?: string;
  creator?: string;
  creatorId?: string;
  title?: TemplateString;
  description?: string;
  images?: TwitterImage | TwitterImage[];
};

export type Verification = {
  google?: null | string | number | Array<string | number>;
  yahoo?: null | string | number | Array<string | number>;
  yandex?: null | string | number | Array<string | number>;
  me?: null | string | number | Array<string | number>;
  other?: Record<string, string | number | Array<string | number>>;
};

export type ThemeColorDescriptor = { color: string; media?: string };
export type ColorScheme = "normal" | "light" | "dark" | "light dark" | "dark light" | "only light";

export type Metadata = {
  /** Base for relative URLs in canonical, Open Graph and Twitter fields. */
  metadataBase?: null | URL;
  title?: null | TemplateString;
  description?: null | string;
  applicationName?: null | string;
  authors?: null | Author | Author[];
  generator?: null | string;
  keywords?: null | string | string[];
  referrer?: null | string;
  creator?: null | string;
  publisher?: null | string;
  category?: null | string;
  classification?: null | string;
  robots?: null | string | Robots;
  alternates?: null | AlternateURLs;
  icons?: null | Url | Icon[] | Icons;
  manifest?: null | Url;
  openGraph?: null | OpenGraph;
  twitter?: null | Twitter;
  verification?: Verification;
  appleWebApp?:
    | null
    | boolean
    | {
        capable?: boolean;
        title?: string;
        statusBarStyle?: "default" | "black" | "black-translucent";
        startupImage?: Url | Array<Url | { url: Url; media?: string }>;
      };
  formatDetection?: null | {
    telephone?: boolean;
    date?: boolean;
    address?: boolean;
    email?: boolean;
    url?: boolean;
  };
  archives?: null | string | string[];
  assets?: null | string | string[];
  bookmarks?: null | string | string[];
  other?: Record<string, string | number | Array<string | number>>;
};

/** What `generateMetadata`'s second argument resolves to: the parent segments' metadata. */
export type ResolvedMetadata = Omit<Metadata, "title"> & { title?: string };
export type ResolvingMetadata = Promise<ResolvedMetadata>;

export type Viewport = {
  width?: string | number;
  height?: string | number;
  initialScale?: number;
  minimumScale?: number;
  maximumScale?: number;
  userScalable?: boolean;
  viewportFit?: "auto" | "cover" | "contain";
  interactiveWidget?: "resizes-visual" | "resizes-content" | "overlays-content";
  themeColor?: null | string | ThemeColorDescriptor | ThemeColorDescriptor[];
  colorScheme?: null | ColorScheme;
};

type RobotsRule = {
  userAgent?: string | string[];
  allow?: string | string[];
  disallow?: string | string[];
  crawlDelay?: number;
};

type SitemapEntry = {
  url: string;
  lastModified?: string | Date;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
  alternates?: { languages?: Record<string, string> };
  images?: string[];
  videos?: Array<{ title: string; thumbnail_loc: string; description: string }>;
};

type ManifestIcon = {
  src: string;
  type?: string;
  sizes?: string;
  purpose?: "any" | "maskable" | "monochrome";
};

/** Return types for app/robots.ts, app/sitemap.ts and app/manifest.ts. */
export declare namespace MetadataRoute {
  type Robots = {
    rules: RobotsRule | RobotsRule[];
    sitemap?: string | string[];
    host?: string;
  };
  type Sitemap = SitemapEntry[];
  type Manifest = {
    name?: string;
    short_name?: string;
    description?: string;
    start_url?: string;
    scope?: string;
    display?: "fullscreen" | "standalone" | "minimal-ui" | "browser";
    orientation?: string;
    background_color?: string;
    theme_color?: string;
    icons?: ManifestIcon[];
    [key: string]: unknown;
  };
}
