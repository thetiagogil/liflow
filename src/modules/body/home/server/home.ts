import { getFormatter, getTranslations } from "next-intl/server";
import type { HomeItem, ModuleHome } from "@/shared/module";
import { today, weekStart } from "@/shared/utils/date";
import { planTextVersion, type Track } from "../../agreement/domain/agreement";
import { findDue } from "../../agreement/domain/ask-days";
import { readAgreement } from "../../agreement/server/agreement";
import { mealNames } from "../../day/domain/day";
import { countSleep } from "../../day/domain/night";
import { readDay } from "../../day/server/day";
import { tickPlanItem } from "../../plan/actions/plan";
import { findPlanOn } from "../../plan/domain/plan";
import { readPlan } from "../../plan/server/plan";
import { readWorkouts } from "../../records/server/records";
import { showMinutes } from "../../shared/minutes";
import { averageWeeks, showKilos } from "../../weight/domain/weight";
import { readWeights } from "../../weight/server/weights";

/** What the body module gives to Início. */
export async function loadHome(): Promise<ModuleHome> {
  const day = today();
  const [t, format, agreement] = await Promise.all([
    getTranslations("body"),
    getFormatter(),
    readAgreement(),
  ]);
  const nothing = { toLog: [], logged: [], next: [] };
  if (!agreement) return { ...nothing, line: { empty: t("home.notYet") } };

  const { tracks, askDays, textVersion } = agreement;
  const [logged, weights, workouts, plan] = await Promise.all([
    readDay(day),
    readWeights(day, 7),
    readWorkouts(weekStart(day), day),
    textVersion < planTextVersion
      ? { items: [], ticks: [] }
      : readPlan(day, day),
  ]);
  const planned = findPlanOn(plan, day);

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

  const has: Record<Track, boolean> = {
    weight: Boolean(logged.weight),
    sleep: Boolean(logged.night),
    food: eaten > 0,
    workouts: logged.workouts.length > 0,
    pains: logged.pains.length > 0,
    medicines: logged.medicines.length > 0,
  };
  const due = findDue({
    day,
    tracks,
    askDays,
    logged: tracks.filter(
      (track) =>
        has[track] ||
        // Ticking it in the plan logs it.
        (track === "workouts" && planned.some(({ minutes }) => minutes)),
    ),
  });
  // One line for all: "Peso, sono e comida".
  const names = due.map((track, index) =>
    index === 0 ? t(`tracks.${track}`) : t(`tracks.${track}`).toLowerCase(),
  );

  const week = averageWeeks(weights).find(
    ({ monday }) => monday === weekStart(day),
  );

  return {
    ...nothing,
    plan: planned.map(({ id, title, minutes, isDone }) => ({
      id,
      title,
      detail: minutes
        ? t("plan.detail", { time: showMinutes(minutes) })
        : undefined,
      isDone,
      tick: tickPlanItem.bind(null, id, day),
    })),
    toLog:
      due.length === 0
        ? []
        : [
            {
              title: t("home.toLog"),
              detail: format.list(names),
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
