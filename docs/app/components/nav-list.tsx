"use client";

import { useEffect, useState } from "react";
import { usePathname } from "swift-rust/router";
import { CHAPTERS, chapterOf } from "../navigation";
import type { Heading } from "./markdown";

function usePath() {
  return usePathname().replace(/\/+$/, "") || "/";
}

/** The headings of the open page, and the one being read. */
function useHeadings(path: string) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [reading, setReading] = useState("");

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new path means new headings
  useEffect(() => {
    const found = [...document.querySelectorAll<HTMLElement>(".doc h2[id]")];
    setHeadings(found.map(({ id, textContent }) => ({ id, title: textContent ?? "" })));
    const update = () => {
      const passed = found.filter((heading) => heading.getBoundingClientRect().top < 160);
      setReading(passed.at(-1)?.id ?? "");
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [path]);

  return { headings, reading };
}

export function ChapterTabs() {
  const path = usePath();
  const current = path.startsWith("/docs") ? chapterOf(path).id : "";
  return (
    <nav className="chapters" aria-label="Chapters">
      {CHAPTERS.map((chapter) => (
        <a
          key={chapter.id}
          href={chapter.groups[0]?.items[0]?.href}
          aria-current={chapter.id === current ? "true" : undefined}
        >
          {chapter.title}
        </a>
      ))}
    </nav>
  );
}

export function NavList({ all = false }: { all?: boolean }) {
  const path = usePath();
  const { headings, reading } = useHeadings(path);
  const chapters = all ? CHAPTERS : [chapterOf(path)];
  return chapters.map((chapter) => (
    <div key={chapter.id} className="nav-chapter">
      {all && <p>{chapter.title}</p>}
      {chapter.groups.map((group) => (
        <div key={group.title}>
          <h3>{group.title}</h3>
          <ul>
            {group.items.map((item) => (
              <li key={item.href}>
                <a href={item.href} aria-current={path === item.href ? "page" : undefined}>
                  {item.label ?? item.title}
                </a>
                {!all && path === item.href && headings.length > 1 && (
                  <ul className="nav-headings">
                    {headings.map((heading) => (
                      <li key={heading.id}>
                        <a
                          href={`#${heading.id}`}
                          aria-current={heading.id === reading ? "location" : undefined}
                        >
                          {heading.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  ));
}
