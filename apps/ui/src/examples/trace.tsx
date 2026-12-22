import { Trace, TraceStep } from "@/components/ui/trace";

export default function Example() {
  return (
    <Trace className="max-w-md">
      <TraceStep title="Read the order" meta="0.2 s" />
      <TraceStep title="Checked stock in 3 warehouses" meta="1.4 s" defaultOpen>
        Lisbon has 12 left. Porto and Faro are sold out.
      </TraceStep>
      <TraceStep title="Booking the courier" status="running" />
      <TraceStep title="Email the customer" status="waiting" />
    </Trace>
  );
}
