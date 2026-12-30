import { getTranslations } from "next-intl/server";
import type { ModuleHome } from "@/shared/module";
import { monthStart, showMonth, today } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import { readAccounts } from "../../accounts/server/accounts";
import { addQuietDay } from "../../entries/actions/entries";
import { describeEntry, signedCents } from "../../entries/domain/entry";
import { isQuietDay, readEntries } from "../../entries/server/entries";
import { readMonth } from "../../summary/server/month";

/** What finance gives to Início. */
export async function loadHome(): Promise<ModuleHome> {
  const day = today();
  const [t, accounts, entries, isQuiet, month] = await Promise.all([
    getTranslations("finance"),
    readAccounts(),
    readEntries({ limit: 100, day }),
    isQuietDay(day),
    readMonth(monthStart(day)),
  ]);

  if (accounts.every(({ isArchived }) => isArchived)) {
    return {
      toLog: [],
      logged: [],
      next: [],
      line: { empty: t("accounts.none") },
    };
  }

  const logged = entries.map((entry) => ({
    ...describeEntry(entry, t(`entries.kinds.${entry.kind}`)),
    value: showChange(signedCents(entry)),
  }));
  const hasExpense = entries.some(({ kind }) => kind === "expense");
  const isDone = hasExpense || isQuiet;

  return {
    toLog: isDone
      ? []
      : [
          {
            title: t("home.expenses"),
            action: { label: t("home.log") },
            skip: {
              label: t("home.nothingSpent"),
              run: addQuietDay.bind(null, day),
            },
          },
        ],
    logged:
      isQuiet && !hasExpense
        ? [...logged, { title: t("home.quietDay") }]
        : logged,
    next: [],
    line: {
      value: showCents(month.spentCents),
      detail: t("home.spent", { month: showMonth(day).toLowerCase() }),
    },
  };
}
