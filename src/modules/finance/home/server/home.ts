import { getTranslations } from "next-intl/server";
import type { ModuleHome } from "@/shared/module";
import { monthStart, showDay, showMonth, today } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";
import { readAccounts } from "../../accounts/server/accounts";
import { isCheckDue } from "../../balance-checks/domain/due";
import { readFree } from "../../budgets/server/budgets";
import { addQuietDay } from "../../entries/actions/entries";
import { describeEntry } from "../../entries/domain/entry";
import { isQuietDay, readEntries } from "../../entries/server/entries";
import { loadRepeats } from "../../repeats/server/home";
import { readMonth } from "../../summary/server/month";

/** What finance gives to Início. */
export async function loadHome(): Promise<ModuleHome> {
  const day = today();
  const [t, tEntries, accounts, entries, isQuiet, month, repeats] =
    await Promise.all([
      getTranslations("finance"),
      getTranslations("finance.entries"),
      readAccounts(),
      readEntries({ limit: 100, filters: { from: day, to: day } }),
      isQuietDay(day),
      readMonth(monthStart(day)),
      loadRepeats(day),
    ]);

  if (accounts.every(({ isArchived }) => isArchived)) {
    return {
      toLog: [],
      logged: [],
      next: [],
      line: { empty: t("accounts.none") },
    };
  }

  const free = await readFree(day, month);
  const logged = entries.map((entry) => describeEntry(entry, tEntries));
  const hasExpense = entries.some(({ kind }) => kind === "expense");
  const isDone = hasExpense || isQuiet;

  const checks = accounts
    .filter((account) => isCheckDue(account, day))
    .map(({ id, name, checkedOn }) => ({
      title: t("home.balance", { account: name }),
      detail: checkedOn
        ? t("accounts.checkedOn", { day: showDay(checkedOn) })
        : t("home.neverChecked"),
      action: {
        label: t("home.check"),
        href: `/finance/accounts/${id}?check=1`,
      },
    }));

  return {
    toLog: [
      ...(isDone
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
          ]),
      ...repeats.toLog,
      ...checks,
    ],
    logged:
      isQuiet && !hasExpense
        ? [...logged, { title: t("home.quietDay") }]
        : logged,
    next: repeats.next,
    line: free
      ? {
          value: showCents(free.cents),
          detail: [
            free.perDayCents > 0
              ? t("home.freePerDay", { amount: showCents(free.perDayCents) })
              : t("home.free"),
            free.expectedCents > 0 &&
              t("home.expected", { amount: showCents(free.expectedCents) }),
          ]
            .filter(Boolean)
            .join(". "),
        }
      : {
          value: showCents(month.spentCents),
          detail: t("home.spent", { month: showMonth(day).toLowerCase() }),
        },
  };
}
