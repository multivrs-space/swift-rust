"use client";

import { useState } from "react";
import { Combobox } from "@/components/ui/combobox";

export default function Example() {
  const [country, setCountry] = useState("pt");
  return (
    <Combobox
      label="Country"
      value={country}
      onValueChange={setCountry}
      placeholder="Choose a country"
      options={[
        { value: "br", label: "Brazil" },
        { value: "gh", label: "Ghana" },
        { value: "jp", label: "Japan" },
        { value: "nz", label: "New Zealand" },
        { value: "pt", label: "Portugal" },
      ]}
    />
  );
}
