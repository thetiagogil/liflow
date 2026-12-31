"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { abilityNames, type Ability } from "../domain/abilities";

/** What the assistant may do besides reading, one box to tick for each. */
export function AbilityFields({ first }: { first: Ability[] }) {
  const t = useTranslations("body.assistant");
  const [chosen, setChosen] = useState(first);

  return (
    <fieldset>
      <legend className="font-medium">{t("may")}</legend>
      <p className="text-muted">{t("mayDetail")}</p>
      <div className="mt-2">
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
      </div>
    </fieldset>
  );
}
