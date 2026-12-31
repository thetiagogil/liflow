import { getFormatter, getTranslations } from "next-intl/server";
import type { HomeItem, ModuleHome } from "@/shared/module";
import { addDays, today, weekStart } from "@/shared/utils/date";
import {
  pickTracks,
  planTextVersion,
  type BodyModule,
  type Track,
} from "../../agreement/domain/agreement";
import { findDue, type AskDays } from "../../agreement/domain/ask-days";
import { readAgreement } from "../../agreement/server/agreement";
import { loadCareDates } from "../../care/server/dates";
import { mealNames } from "../../day/domain/day";
import { countSleep } from "../../day/domain/night";
import { readDay, readNights } from "../../day/server/day";
import { tickPlanItem } from "../../plan/actions/plan";
import { findPlanOn } from "../../plan/domain/plan";
import { readPlan } from "../../plan/server/plan";
import { readWorkouts } from "../../records/server/records";
import { showMinutes } from "../../shared/minutes";
import { averageWeeks, showKilos } from "../../weight/domain/weight";
import { readWeights } from "../../weight/server/weights";
import { averageSleep } from "../../wellbeing/domain/week";

/** How far ahead an appointment shows on Início. */
const daysAhead = 14;

/** What the fitness module gives to Início. */
export async function loadFitness(): Promise<ModuleHome> {
  const day = today();
  const [t, agreement] = await Promise.all([
    getTranslations("body"),
    readAgreement(),
  ]);
  if (!agreement) return showNothing(t("home.notYet"));

  const { askDays, textVersion } = agreement;
  const tracks = pickTracks(agreement.tracks, "fitness");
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
  const week = averageWeeks(weights).find(
    ({ monday }) => monday === weekStart(day),
  );
  const items: (HomeItem | false | undefined)[] = [
    logged.weight && {
      title: t("tracks.weight"),
      value: showKilos(logged.weight.grams),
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
  ];
  const has: Track[] = [];
  if (logged.weight) has.push("weight");
  if (eaten > 0) has.push("food");
  // Ticking a workout in the plan logs it, so it is not asked for twice.
  if (logged.workouts.length > 0 || planned.some(({ minutes }) => minutes)) {
    has.push("workouts");
  }

  return {
    plan: planned.map(({ id, title, minutes, isDone }) => ({
      id,
      title,
      detail: minutes
        ? t("plan.detail", { time: showMinutes(minutes) })
        : undefined,
      isDone,
      tick: tickPlanItem.bind(null, id, day),
    })),
    toLog: await ask("fitness", { day, tracks, askDays, logged: has }),
    logged: items.filter((item) => !!item),
    next: [],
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

/** What the health module gives to Início. */
export async function loadHealth(): Promise<ModuleHome> {
  const day = today();
  const [t, agreement] = await Promise.all([
    getTranslations("body"),
    readAgreement(),
  ]);
  if (!agreement) return showNothing(t("home.notYet"));

  const tracks = pickTracks(agreement.tracks, "health");
  const [logged, nights, next] = await Promise.all([
    readDay(day),
    readNights(weekStart(day), day),
    loadCareDates(day, addDays(day, daysAhead)),
  ]);
  const slept = logged.night && countSleep(logged.night);
  const sleep = averageSleep(nights);
  const items: (HomeItem | false | undefined)[] = [
    logged.night && {
      title: t("tracks.sleep"),
      value: slept ? showMinutes(slept) : undefined,
    },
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
  ];
  const has: Track[] = [];
  if (logged.night) has.push("sleep");
  if (logged.pains.length > 0) has.push("pains");
  if (logged.medicines.length > 0) has.push("medicines");

  return {
    toLog: await ask("health", {
      day,
      tracks,
      askDays: agreement.askDays,
      logged: has,
    }),
    logged: items.filter((item) => !!item),
    next: next.map(({ title, detail, value, day }) => ({
      title,
      detail,
      value,
      day,
    })),
    line:
      tracks.includes("sleep") && sleep !== null
        ? { value: showMinutes(sleep), detail: t("home.sleep") }
        : { empty: t("home.nothing") },
  };
}

function showNothing(empty: string): ModuleHome {
  return { toLog: [], logged: [], next: [], line: { empty } };
}

type Asked = {
  day: string;
  tracks: Track[];
  askDays: AskDays;
  logged: Track[];
};

/** One line for all that is still to log in a module: "Peso e comida". */
async function ask(
  module: BodyModule,
  asked: Asked,
): Promise<ModuleHome["toLog"]> {
  const due = findDue(asked);
  if (due.length === 0) return [];

  const [t, format] = await Promise.all([
    getTranslations("body"),
    getFormatter(),
  ]);
  const names = due.map((track, index) =>
    index === 0 ? t(`tracks.${track}`) : t(`tracks.${track}`).toLowerCase(),
  );

  return [
    {
      title: t(`home.${module}ToLog`),
      detail: format.list(names),
      action: { label: t("home.log"), href: `/${module}` },
    },
  ];
}
