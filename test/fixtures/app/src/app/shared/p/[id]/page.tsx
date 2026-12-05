import { Counter } from "@/components/counter";
import { ParamsLabel } from "@/components/route-state";

export default function Param({ params }: { params: { id: string } }) {
  return (
    <section data-page={`p-${params.id}`}>
      <h2>Param {params.id}</h2>
      <ParamsLabel />
      <Counter start={0} label={`p-${params.id}`} />
    </section>
  );
}
