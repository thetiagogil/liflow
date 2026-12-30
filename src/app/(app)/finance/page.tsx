import {
  readBudgets,
  readFree,
} from "@/modules/finance/budgets/server/budgets";
import { readChoices } from "@/modules/finance/entries/server/choices";
import { readTotals } from "@/modules/finance/entries/server/entries";
import { SummaryPage } from "@/modules/finance/summary/components/summary-page";
import { readDays, readMonth } from "@/modules/finance/summary/server/month";
import {
  monthEnd,
  monthStart,
  readMonthName,
  today,
} from "@/shared/utils/date";

export default async function FinancePage({
  searchParams,
}: PageProps<"/finance">) {
  const day = today();
  const now = monthStart(day);
  const asked = readMonthName((await searchParams).month, day);
  const start = asked > now ? now : asked;
  const [choices, month, days, budgets, { gainedCents }] = await Promise.all([
    readChoices(),
    readMonth(start),
    readDays(start),
    readBudgets(),
    readTotals({ from: start, to: monthEnd(start) }),
  ]);

  return (
    <SummaryPage
      today={day}
      start={start}
      choices={choices}
      month={month}
      days={days}
      free={start === now ? await readFree(day, month) : null}
      budgets={budgets}
      gainedCents={gainedCents}
    />
  );
}
