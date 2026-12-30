import {
  readBudgets,
  readFree,
} from "@/modules/finance/budgets/server/budgets";
import { readChoices } from "@/modules/finance/entries/server/choices";
import { readTotals } from "@/modules/finance/entries/server/entries";
import { SummaryPage } from "@/modules/finance/summary/components/summary-page";
import { readMonth } from "@/modules/finance/summary/server/month";
import { monthStart, showMonth, today } from "@/shared/utils/date";

export default async function FinancePage() {
  const day = today();
  const start = monthStart(day);
  const [choices, month, budgets, { gainedCents }] = await Promise.all([
    readChoices(),
    readMonth(start),
    readBudgets(),
    readTotals({ from: start, to: day }),
  ]);

  return (
    <SummaryPage
      choices={choices}
      monthName={showMonth(start)}
      month={month}
      free={await readFree(day, month)}
      budgets={budgets}
      gainedCents={gainedCents}
    />
  );
}
