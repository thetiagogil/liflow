import { getTranslations } from "next-intl/server";
import type { HomeItem, ModuleHome } from "@/shared/module";
import { today, weekStart } from "@/shared/utils/date";
import { readAgreement } from "../../agreement/server/agreement";
import { mealNames } from "../../day/domain/day";
import { countSleep } from "../../day/domain/night";
import { readDay } from "../../day/server/day";
import { readWorkouts } from "../../records/server/records";
import { showMinutes } from "../../shared/minutes";
import { averageWeeks, showKilos } from "../../weight/domain/weight";
import { readWeights } from "../../weight/server/weights";

/** What the body module gives to Início. */
export async function loadHome(): Promise<ModuleHome> {
  const day = today();
  const [t, agreement] = await Promise.all([
    getTranslations("body"),
    readAgreement(),
  ]);
  const nothing = { toLog: [], logged: [], next: [] };
  if (!agreement) return { ...nothing, line: { empty: t("home.notYet") } };

  const { tracks } = agreement;
  const [logged, weights, workouts] = await Promise.all([
    readDay(day),
    readWeights(day, 7),
    readWorkouts(weekStart(day), day),
  ]);

  const eaten = mealNames.filter((name) => logged.meals[name]).length;
  const slept = logged.night && countSleep(logged.night);
  const items: HomeItem[] = [
    logged.weight && {
      title: t("tracks.weight"),
      value: showKilos(logged.weight.grams),
    },
    logged.night && {
      title: t("tracks.sleep"),
      value: slept ? showMinutes(slept) : undefined,
    },
    eaten > 0 && {
      title: t("tracks.food"),
      value: t("home.meals", { count: eaten }),
    },
    ...logged.workouts.map(({ name, minutes }) => ({
      title: name,
      detail: t("records.workouts.one"),
      value: showMinutes(minutes),
    })),
    ...logged.pains.map(({ name, score }) => ({
      title: name,
      detail: t("records.pains.one"),
      value: t("records.scoreOf", { score }),
    })),
    ...logged.medicines.map(({ name, time }) => ({
      title: name,
      detail: t("records.medicines.one"),
      value: time,
    })),
  ].filter((item) => item !== undefined && item !== false);

  const week = averageWeeks(weights).find(
    ({ monday }) => monday === weekStart(day),
  );

  return {
    ...nothing,
    toLog:
      items.length > 0
        ? []
        : [
            {
              title: t("home.toLog"),
              action: { label: t("home.log"), href: "/body" },
            },
          ],
    logged: items,
    line:
      tracks.includes("weight") && week
        ? { value: showKilos(week.grams), detail: t("home.weight") }
        : tracks.includes("workouts") && workouts.length > 0
          ? {
              value: String(workouts.length),
              detail: t("home.workouts", { count: workouts.length }),
            }
          : { empty: t("home.nothing") },
  };
}
