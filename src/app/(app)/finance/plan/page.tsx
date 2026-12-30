import { readAccounts } from "@/modules/finance/accounts/server/accounts";
import { readCategories } from "@/modules/finance/categories/server/categories";
import { PlanPage } from "@/modules/finance/repeats/components/plan-page";
import { readRepeats } from "@/modules/finance/repeats/server/repeats";
import { today } from "@/shared/utils/date";

export default async function FinancePlanPage({
  searchParams,
}: PageProps<"/finance/plan">) {
  const [{ confirm }, repeats, accounts, categories] = await Promise.all([
    searchParams,
    readRepeats(),
    readAccounts(),
    readCategories(),
  ]);

  return (
    <PlanPage
      today={today()}
      repeats={repeats}
      choices={{ accounts, categories }}
      confirmId={typeof confirm === "string" ? confirm : undefined}
    />
  );
}
