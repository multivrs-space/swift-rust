import { CHAPTERS } from "./navigation";

export interface SearchItem {
  title: string;
  href: string;
  section: string;
  description: string;
  keywords: string;
}

const ITEMS: SearchItem[] = [
  ...CHAPTERS.flatMap((chapter) =>
    chapter.groups.flatMap((group) =>
      group.items.map((page) => ({
        title: page.title,
        href: page.href,
        section: chapter.title,
        description: page.description.replaceAll("`", ""),
        keywords: `${page.label ?? ""} ${page.keywords ?? ""} ${group.title}`,
      })),
    ),
  ),
  {
    title: "Font browser",
    href: "/fonts",
    section: "Tools",
    description: "Try your own words in every Google font.",
    keywords: "typography gallery preview",
  },
  {
    title: "Video examples",
    href: "/videos",
    section: "Tools",
    description: "See the video component play.",
    keywords: "youtube vimeo html5 lightbox",
  },
];

function score(item: SearchItem, words: string[]): number {
  const title = item.title.toLowerCase();
  const keywords = item.keywords.toLowerCase();
  const description = item.description.toLowerCase();
  let total = 0;
  for (const word of words) {
    if (title.startsWith(word)) total += 6;
    else if (title.includes(word)) total += 5;
    else if (keywords.includes(word)) total += 3;
    else if (description.includes(word)) total += 1;
    else return 0;
  }
  return total;
}

/** Pages that contain every word of the query, best first. An empty query lists every page. */
export function searchFrameworkDocs(query: string): SearchItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return ITEMS;
  return ITEMS.map((item) => ({ item, points: score(item, words) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .map(({ item }) => item);
}
