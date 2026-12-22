import { Explorer } from "./components/explorer";
import { CHAPTERS } from "./navigation";

export default function HomePage() {
  return (
    <div className="home">
      <header>
        <h1>Make a website out of folders</h1>
        <div>
          <p>
            Swift Rust is a React framework that runs on Bun. You add files, and they become pages,
            data and forms. These docs start from nothing and explain every step.
          </p>
          <p>
            <a className="button" href="/docs">
              Start learning
            </a>
            <a href="/docs/getting-started/installation">Install it now</a>
          </p>
        </div>
      </header>

      <section>
        <h2>Open a file to see what it does</h2>
        <Explorer />
      </section>

      <section className="contents">
        {CHAPTERS.map((chapter) => (
          <div key={chapter.id}>
            <header>
              <h2>{chapter.title}</h2>
              <p>{chapter.description}</p>
            </header>
            <div>
              {chapter.groups.map((group) => (
                <div key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.items.map((page) => (
                      <li key={page.href}>
                        <a href={page.href}>{page.label ?? page.title}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
