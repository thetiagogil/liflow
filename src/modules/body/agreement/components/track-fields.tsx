"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { SelectField } from "@/shared/components/select-field";
import { weekdays } from "@/shared/utils/date";
import { trackNames, type Track } from "../domain/agreement";
import { firstAskDays, nameAskDay, type AskDays } from "../domain/ask-days";

type TrackFieldsProps = { first: readonly Track[]; askDays: AskDays };

/** What the person wants to log, one box to tick for each, and how often. */
export function TrackFields({ first, askDays }: TrackFieldsProps) {
  const t = useTranslations("body.tracks");
  const [chosen, setChosen] = useState(first);

  return (
    <fieldset>
      <legend className="sr-only">{t("title")}</legend>
      {trackNames.map((track) => (
        <div key={track} className="flex flex-wrap items-center gap-x-4">
          {/* Every box has the same name, so the form sends a list. */}
          <CheckboxField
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
          {chosen.includes(track) && (
            <AskFields
              track={track}
              // What was off starts as it does for someone new.
              first={(first.includes(track) ? askDays : firstAskDays)[track]}
            />
          )}
        </div>
      ))}
    </fieldset>
  );
}

const often = ["daily", "someDays", "whenever"] as const;

type Often = (typeof often)[number];

function findOften({ length }: { length: number }): Often {
  if (length === 0) return "whenever";

  return length === weekdays.length ? "daily" : "someDays";
}

/** How often one thing is logged, with the days when it is only some. */
function AskFields({ track, first }: { track: Track; first: AskDays[Track] }) {
  const t = useTranslations();
  const [chosen, setChosen] = useState(findOften(first));
  const [some, setSome] = useState(chosen === "someDays" ? first : []);

  return (
    <>
      {/* Room for the longest words beside the name. */}
      <div className="min-w-[min(12rem,100%)] flex-1">
        <SelectField
          label={t("body.tracks.when", { track: t(`body.tracks.${track}`) })}
          hideLabel
          layout="beside"
          options={often.map((value) => ({
            value,
            label: t(`body.tracks.${value}`),
          }))}
          value={chosen}
          onValueChange={(value) => setChosen(value as Often)}
        />
      </div>
      {chosen === "daily" &&
        weekdays.map((weekday) => (
          <input
            key={weekday}
            type="hidden"
            name="askOn"
            value={nameAskDay(track, weekday)}
          />
        ))}
      {chosen === "someDays" && (
        <div className="flex w-full flex-wrap justify-between gap-y-2 pt-1 pb-3">
          {weekdays.map((weekday) => (
            <CheckboxField
              key={weekday}
              name="askOn"
              value={nameAskDay(track, weekday)}
              label={`${t(`body.tracks.${track}`)}, ${t(`calendar.weekdays.${weekday}.long`)}`}
              circle={t(`calendar.weekdays.${weekday}.short`)}
              checked={some.includes(weekday)}
              onCheckedChange={(isOn) =>
                setSome(
                  isOn
                    ? [...some, weekday]
                    : some.filter((other) => other !== weekday),
                )
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
