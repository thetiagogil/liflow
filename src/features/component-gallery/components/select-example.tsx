"use client";

import { useState } from "react";
import { SelectField } from "@/shared/components/select-field";

const options = [
  { value: "bank", label: "Banco" },
  { value: "cash", label: "Dinheiro" },
];

export function SelectExample() {
  const [kind, setKind] = useState("bank");
  const field = { options, value: kind, onValueChange: setKind };

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <SelectField label="Tipo" {...field} />
      <SelectField label="Tipo" error="Escolhe um tipo." {...field} />
      <SelectField label="Tipo" disabled {...field} />
    </div>
  );
}
