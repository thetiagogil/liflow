import { notFound } from "next/navigation";
import { AccountPage } from "@/modules/finance/accounts/components/account-page";
import { readAccounts } from "@/modules/finance/accounts/server/accounts";
import { BalanceCheck } from "@/modules/finance/balance-checks/components/balance-check";
import { ValueUpdate } from "@/modules/finance/balance-checks/components/value-update";
import { canBeChecked } from "@/modules/finance/balance-checks/domain/due";
import { readCategories } from "@/modules/finance/categories/server/categories";
import { readTotals } from "@/modules/finance/entries/server/entries";

export default async function FinanceAccountPage({
  params,
  searchParams,
}: PageProps<"/finance/accounts/[id]">) {
  const [{ id }, { check }, accounts, categories] = await Promise.all([
    params,
    searchParams,
    readAccounts(),
    readCategories(),
  ]);
  const account = accounts.find((one) => one.id === id);
  if (!account) notFound();

  const { gainedCents } = await readTotals({ account: id });

  return (
    <AccountPage
      account={account}
      gainedCents={gainedCents}
      check={
        canBeChecked(account) ? (
          <BalanceCheck
            {...{ account, accounts, categories }}
            startsOpen={check === "1"}
          />
        ) : (
          !account.isArchived && <ValueUpdate account={account} />
        )
      }
    />
  );
}
