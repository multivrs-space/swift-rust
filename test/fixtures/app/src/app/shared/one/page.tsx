import { Slot } from "@/components/slot";
import { ThemeLabel } from "@/components/theme";

export default function One() {
  return (
    <section data-page="one">
      <h2>One</h2>
      <p>
        Theme: <ThemeLabel />
      </p>
      <Slot>
        <a href="#slot" data-slot-target>
          slotted <strong>link</strong>
        </a>
      </Slot>
    </section>
  );
}
