"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Card } from "@/shared/components/card";
import { ChoiceField } from "@/shared/components/choice-field";
import { TextField } from "@/shared/components/text-field";
import { showShortDay } from "@/shared/utils/date";
import { useAutoSave, type SaveStatus } from "@/shared/utils/use-auto-save";
import { showMinutes } from "../../shared/minutes";
import {
  gramsToText,
  parseGrams,
  showKilos,
  type Weight,
} from "../../weight/domain/weight";
import { saveMeal, saveNight, saveWeight } from "../actions/day";
import { mealNames, type MealName, type Meals } from "../domain/day";
import { countSleep, emptyNight, type Night } from "../domain/night";

type PartProps = {
  day: string;
  /** Each field says how its own save went. */
  onStatus: (field: string, status: SaveStatus) => void;
};

/** Half a weight, such as "7", waits until it is one. */
const isWeight = (text: string) => !text.trim() || parseGrams(text) !== null;

type WeightCardProps = PartProps & { weight?: Weight; before?: Weight };

export function WeightCard({ day, weight, before, onStatus }: WeightCardProps) {
  const t = useTranslations("body");
  const [isWrong, setIsWrong] = useState(false);
  const { value, change, saveNow } = useAutoSave(
    weight ? gramsToText(weight.grams) : "",
    {
      save: (text) => saveWeight(day, text),
      isRight: isWeight,
      onStatus: (status) => onStatus("weight", status),
    },
  );

  return (
    <Card title={t("tracks.weight")}>
      <TextField
        label={t("day.weight")}
        suffix="kg"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onValueChange={(text) => {
          setIsWrong(false);
          change(text);
        }}
        onBlur={() => {
          setIsWrong(!isWeight(value));
          saveNow();
        }}
        error={isWrong ? t("day.wrongWeight") : undefined}
        hint={
          before &&
          t("weight.dayWeight", {
            day: showShortDay(before.day),
            weight: showKilos(before.grams),
          })
        }
      />
    </Card>
  );
}

const restedChoices = ["1", "2", "3", "4", "5"].map((value) => ({
  value,
  label: value,
}));

export function NightCard({
  day,
  night,
  onStatus,
}: PartProps & { night?: Night }) {
  const t = useTranslations("body");
  // Without the day that a night from the database also has.
  const first = night
    ? { bedAt: night.bedAt, wokeAt: night.wokeAt, rested: night.rested }
    : emptyNight;
  const { value, change, saveNow } = useAutoSave<Night>(first, {
    save: (next) => saveNight(day, next),
    onStatus: (status) => onStatus("night", status),
  });
  const minutes = countSleep(value);

  return (
    <Card
      title={t("tracks.sleep")}
      value={minutes === null ? undefined : showMinutes(minutes)}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3">
          <TextField
            label={t("day.bedAt")}
            type="time"
            value={value.bedAt}
            onValueChange={(bedAt) => change({ ...value, bedAt })}
            onBlur={() => saveNow()}
          />
          <TextField
            label={t("day.wokeAt")}
            type="time"
            value={value.wokeAt}
            onValueChange={(wokeAt) => change({ ...value, wokeAt })}
            onBlur={() => saveNow()}
          />
        </div>
        <div>
          <p aria-hidden="true" className="mb-1.5 text-sm font-semibold">
            {t("day.rested")}
          </p>
          <ChoiceField
            label={t("day.rested")}
            name="rested"
            options={restedChoices}
            value={value.rested}
            onValueChange={(rested) => {
              const next = { ...value, rested };
              change(next);
              saveNow(next);
            }}
          />
        </div>
      </div>
    </Card>
  );
}

export function MealsCard({ meals, ...part }: PartProps & { meals: Meals }) {
  const t = useTranslations("body");

  return (
    <Card title={t("tracks.food")}>
      <div className="flex flex-col gap-4">
        {mealNames.map((name) => (
          <MealField key={name} {...part} name={name} first={meals[name]} />
        ))}
      </div>
    </Card>
  );
}

function MealField({
  day,
  name,
  first = "",
  onStatus,
}: PartProps & { name: MealName; first?: string }) {
  const t = useTranslations("body");
  const { value, change, saveNow } = useAutoSave(first, {
    save: (text) => saveMeal(day, name, text),
    onStatus: (status) => onStatus(name, status),
  });

  return (
    <TextField
      label={t(`meals.${name}`)}
      placeholder={t("day.eaten")}
      autoComplete="off"
      maxLength={200}
      value={value}
      onValueChange={change}
      onBlur={() => saveNow()}
    />
  );
}
