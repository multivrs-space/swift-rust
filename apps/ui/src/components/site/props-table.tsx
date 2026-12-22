import { InlineCode } from "@/components/site/doc";

export interface ComponentPart {
  name: string;
  /** Whether it also accepts ordinary HTML attributes. */
  attributes: boolean;
  props: {
    name: string;
    type: string;
    required: boolean;
    default?: string;
    description: string;
  }[];
}

export function PropsTable({ parts }: { parts: ComponentPart[] }) {
  const documented = parts.filter((part) => part.props.length > 0);
  const plain = parts.filter((part) => part.props.length === 0 && part.attributes);
  return (
    <div className="flex flex-col gap-8">
      {documented.map((part) => (
        <div key={part.name}>
          <h3 className="font-mono text-sm font-semibold">{part.name}</h3>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a table that scrolls sideways must be reachable by keyboard */}
          <section aria-label={`${part.name} props`} tabIndex={0} className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="text-xs text-fg-muted">
                <tr className="border-b border-border">
                  <th scope="col" className="w-1/4 py-2 pr-4 font-medium">
                    Prop
                  </th>
                  <th scope="col" className="w-1/3 py-2 pr-4 font-medium">
                    Type
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    What it does
                  </th>
                </tr>
              </thead>
              <tbody>
                {part.props.map((prop) => (
                  <tr key={prop.name} className="border-b border-border align-top">
                    <td className="py-2.5 pr-4 font-mono text-[0.8rem]">
                      {prop.name}
                      {prop.required && (
                        <span className="block font-sans text-xs text-fg-muted">Required</span>
                      )}
                    </td>
                    <td className="break-words py-2.5 pr-4 font-mono text-[0.8rem] text-fg-muted">
                      {prop.type}
                    </td>
                    <td className="py-2.5 text-fg-muted">
                      {prop.description}
                      {prop.default !== undefined && (
                        <>
                          {" "}
                          Default: <InlineCode>{prop.default}</InlineCode>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      ))}
      {plain.length > 0 && (
        <p className="text-sm leading-relaxed text-fg-muted">
          {plain.map((part, index) => (
            <span key={part.name}>
              {index > 0 && (index === plain.length - 1 ? " and " : ", ")}
              <InlineCode>{part.name}</InlineCode>
            </span>
          ))}{" "}
          {plain.length === 1 ? "has" : "have"} no props of {plain.length === 1 ? "its" : "their"}{" "}
          own. Pass <InlineCode>className</InlineCode> and any HTML attribute.
        </p>
      )}
    </div>
  );
}
