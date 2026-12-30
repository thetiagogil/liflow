import { readAccounts } from "@/modules/finance/accounts/server/accounts";
import { SummaryPage } from "@/modules/finance/summary/components/summary-page";
import { readMonth } from "@/modules/finance/summary/server/month";
import { monthStart, showMonth, today } from "@/shared/utils/date";

export default async function FinancePage() {
  const start = monthStart(today());
  const [accounts, month] = await Promise.all([
    readAccounts(),
    readMonth(start),
  ]);

  return (
    <SummaryPage
      accounts={accounts}
      monthName={showMonth(start)}
      month={month}
    />
  );
}
