import { getTranslations } from "next-intl/server";
import type { ModuleHome } from "@/shared/module";
import { addDays, daysBetween } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { skipRepeat, unskipRepeat } from "../actions/repeats";
import { daysAhead } from "../domain/repeat";
import { readComingRepeats, readRepeats } from "./repeats";

/** The payments to confirm today, and the ones of the next days. */
export async function loadRepeats(
  day: string,
): Promise<Pick<ModuleHome, "toLog" | "next">> {
  const [t, repeats, coming] = await Promise.all([
    getTranslations("finance.plan"),
    readRepeats(),
    readComingRepeats(addDays(day, 1), addDays(day, 14)),
  ]);

  return {
    toLog: repeats
      .filter(({ nextDay }) => nextDay <= day)
      .map(({ id, type, name, cents, nextDay }) => ({
        title: `${name}, ${showCents(cents)}`,
        detail: t(type === "income" ? "cameIn" : "wentOut"),
        action: {
          label: t("confirm"),
          href: `/finance/plan?confirm=${id}`,
        },
        skip: {
          label: t("skip"),
          run: skipRepeat.bind(null, id, nextDay),
          undo: unskipRepeat.bind(null, id, nextDay),
        },
      })),
    next: coming
      .filter(
        ({ repeat, day: date }) => daysBetween(day, date) <= daysAhead(repeat),
      )
      .map(({ repeat, day: date }) => ({
        title: repeat.name,
        day: date,
        detail: repeat.type === "subscription" ? t("renews") : undefined,
        value: showCents(repeat.cents),
      })),
  };
}
