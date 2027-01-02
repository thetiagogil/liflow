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

type WeightFieldProps = PartProps & { weight?: Weight; before?: Weight };

export function WeightField({
  day,
  weight,
  before,
  onStatus,
}: WeightFieldProps) {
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
    <TextField
      label={t("day.weight")}
      layout="beside"
      placeholder={t("day.weigh")}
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
  );
}

const restedChoices = ["1", "2", "3", "4", "5"].map((value) => ({
  value,
  label: value,
}));

export function NightFields({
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
    <>
      <TextField
        label={t("day.bedAt")}
        layout="beside"
        type="time"
        value={value.bedAt}
        onValueChange={(bedAt) => change({ ...value, bedAt })}
        onBlur={() => saveNow()}
      />
      <TextField
        label={t("day.wokeAt")}
        layout="beside"
        type="time"
        value={value.wokeAt}
        onValueChange={(wokeAt) => change({ ...value, wokeAt })}
        onBlur={() => saveNow()}
        hint={
          minutes === null
            ? undefined
            : t("day.slept", { time: showMinutes(minutes) })
        }
      />
      <ChoiceField
        label={t("day.rested")}
        beside={t("day.rest")}
        name="rested"
        options={restedChoices}
        value={value.rested}
        canClear
        onValueChange={(rested) => {
          const next = { ...value, rested };
          change(next);
          saveNow(next);
        }}
      />
    </>
  );
}

export function MealsCard({ meals, ...part }: PartProps & { meals: Meals }) {
  const t = useTranslations("body");

  return (
    <Card title={t("tracks.food")}>
      {mealNames.map((name) => (
        <MealField key={name} {...part} name={name} first={meals[name]} />
      ))}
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
      layout="beside"
      grows
      placeholder={t("day.eaten")}
      autoComplete="off"
      maxLength={200}
      value={value}
      onValueChange={change}
      onBlur={() => saveNow()}
    />
  );
}
