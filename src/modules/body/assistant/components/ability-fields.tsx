"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { abilityNames, type Ability } from "../domain/abilities";

/** What the assistant may do, one box to tick for each. Reading is always on. */
export function AbilityFields({ first }: { first: Ability[] }) {
  const t = useTranslations("body.assistant");
  const [chosen, setChosen] = useState(first);

  return (
    <fieldset>
      <legend className="mb-1 font-medium">{t("may")}</legend>
      <CheckboxField
        name="read"
        label={t("abilities.read")}
        checked
        disabled
        onCheckedChange={() => {}}
      />
      {abilityNames.map((ability) => (
        <CheckboxField
          key={ability}
          name="may"
          value={ability}
          label={t(`abilities.${ability}`)}
          checked={chosen.includes(ability)}
          onCheckedChange={(isOn) =>
            setChosen(
              isOn
                ? [...chosen, ability]
                : chosen.filter((other) => other !== ability),
            )
          }
        />
      ))}
    </fieldset>
  );
}
