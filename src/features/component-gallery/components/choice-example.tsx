"use client";

import { useState } from "react";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { ChoiceField } from "@/shared/components/choice-field";

export function ChoiceExample() {
  const [kind, setKind] = useState("expense");
  const [isHidden, setIsHidden] = useState(true);

  return (
    <div className="grid items-center gap-5 md:grid-cols-2">
      <ChoiceField
        label="Tipo"
        name="kind"
        options={[
          { value: "expense", label: "Despesa" },
          { value: "income", label: "Receita" },
        ]}
        value={kind}
        onValueChange={setKind}
      />
      <CheckboxField
        label="Consultar registos"
        name="always"
        checked
        disabled
        onCheckedChange={() => {}}
      />
      <CheckboxField
        label="Ocultar"
        name="isHidden"
        checked={isHidden}
        onCheckedChange={setIsHidden}
      />
      <CheckboxField
        label="Segunda"
        circle="seg"
        name="isMonday"
        checked={isHidden}
        onCheckedChange={setIsHidden}
      />
    </div>
  );
}
