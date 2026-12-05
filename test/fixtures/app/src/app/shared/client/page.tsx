import { ThemeLabel } from "@/components/theme";

export default function ClientLayoutPage() {
  return (
    <section data-page="client">
      <h2>Inside a client layout</h2>
      <p data-server-only>{typeof window === "undefined" ? "rendered on the server" : "client"}</p>
      <ThemeLabel />
    </section>
  );
}
