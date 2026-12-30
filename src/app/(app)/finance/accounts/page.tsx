import { AccountsPage } from "@/modules/finance/accounts/components/accounts-page";
import { readAccounts } from "@/modules/finance/accounts/server/accounts";

import { readEntries } from "@/modules/finance/entries/server/entries";

export default async function FinanceAccountsPage() {
  const accounts = await readAccounts();
  const lastEntries = await Promise.all(
    accounts
      .filter(({ isArchived }) => !isArchived)
      .map(
        async ({ id }) =>
          [
            id,
            await readEntries({ limit: 3, filters: { account: id } }),
          ] as const,
      ),
  );

  return (
    <AccountsPage accounts={accounts} lastEntries={new Map(lastEntries)} />
  );
}
