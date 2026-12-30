import { AccountsPage } from "@/modules/finance/accounts/components/accounts-page";
import { readAccounts } from "@/modules/finance/accounts/server/accounts";

export default async function FinanceAccountsPage() {
  return <AccountsPage accounts={await readAccounts()} />;
}
