"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { trackNames, type Track } from "../domain/agreement";

type TrackFieldsProps = { first: readonly Track[] };

/** What the person wants to log, one box to tick for each. */
export function TrackFields({ first }: TrackFieldsProps) {
  const t = useTranslations("body.tracks");
  const [chosen, setChosen] = useState(first);

  return (
    <fieldset>
      <legend className="sr-only">{t("title")}</legend>
      {trackNames.map((track) => (
        // Every box has the same name, so the form sends a list.
        <CheckboxField
          key={track}
          name="tracks"
          value={track}
          label={t(track)}
          checked={chosen.includes(track)}
          onCheckedChange={(isOn) =>
            setChosen(
              isOn
                ? [...chosen, track]
                : chosen.filter((other) => other !== track),
            )
          }
        />
      ))}
    </fieldset>
  );
}
