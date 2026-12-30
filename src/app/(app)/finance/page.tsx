import { readAccounts } from "@/modules/finance/accounts/server/accounts";
import { SummaryPage } from "@/modules/finance/summary/components/summary-page";

export default async function FinancePage() {
  return <SummaryPage accounts={await readAccounts()} />;
}
