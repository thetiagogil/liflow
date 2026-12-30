import { notFound } from "next/navigation";
import { AccountPage } from "@/modules/finance/accounts/components/account-page";
import { readAccounts } from "@/modules/finance/accounts/server/accounts";

export default async function FinanceAccountPage({
  params,
}: PageProps<"/finance/accounts/[id]">) {
  const { id } = await params;
  const account = (await readAccounts()).find((one) => one.id === id);
  if (!account) notFound();

  return <AccountPage account={account} />;
}
