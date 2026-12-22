import { IdField } from "@/components/id-field";
import { ThemeProvider } from "@/components/theme";

const showNote = false;

// Islands placed after server siblings, a skipped conditional and inside a
// client provider: the browser's tree differs from the server's around them.
export default function IdsPage() {
  return (
    <main data-page="ids">
      <h1>Ids</h1>
      {showNote ? <p>note</p> : null}
      <section>
        <span>first</span>
        <IdField label="Name" />
      </section>
      <ThemeProvider initial="light">
        <div>
          <em>inside</em>
          {null}
          <IdField label="Email" />
        </div>
      </ThemeProvider>
    </main>
  );
}
