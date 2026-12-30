import { readChoices } from "@/modules/finance/entries/server/choices";
import { readTotals } from "@/modules/finance/entries/server/entries";
import { SummaryPage } from "@/modules/finance/summary/components/summary-page";
import { readMonth } from "@/modules/finance/summary/server/month";
import { monthStart, showMonth, today } from "@/shared/utils/date";

export default async function FinancePage() {
  const start = monthStart(today());
  const [choices, month, { gainedCents }] = await Promise.all([
    readChoices(),
    readMonth(start),
    readTotals({ from: start, to: today() }),
  ]);

  return (
    <SummaryPage
      choices={choices}
      monthName={showMonth(start)}
      month={month}
      gainedCents={gainedCents}
    />
  );
}
