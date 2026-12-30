import { notFound } from "next/navigation";
import { AccountPage } from "@/modules/finance/accounts/components/account-page";
import { BalanceCheck } from "@/modules/finance/balance-checks/components/balance-check";
import { ValueUpdate } from "@/modules/finance/balance-checks/components/value-update";
import { canBeChecked } from "@/modules/finance/balance-checks/domain/due";
import { readChoices } from "@/modules/finance/entries/server/choices";
import { readTotals } from "@/modules/finance/entries/server/entries";

export default async function FinanceAccountPage({
  params,
  searchParams,
}: PageProps<"/finance/accounts/[id]">) {
  const [{ id }, { check }, choices] = await Promise.all([
    params,
    searchParams,
    readChoices(),
  ]);
  const account = choices.accounts.find((one) => one.id === id);
  if (!account) notFound();

  const { gainedCents } = await readTotals({ account: id });

  return (
    <AccountPage
      account={account}
      gainedCents={gainedCents}
      check={
        canBeChecked(account) ? (
          <BalanceCheck {...{ account, choices }} startsOpen={check === "1"} />
        ) : (
          !account.isArchived && <ValueUpdate account={account} />
        )
      }
    />
  );
}
