import { readAccounts } from "@/modules/finance/accounts/server/accounts";
import { readBudgets } from "@/modules/finance/budgets/server/budgets";
import { readCategories } from "@/modules/finance/categories/server/categories";
import { PlanPage } from "@/modules/finance/repeats/components/plan-page";
import { readRepeats } from "@/modules/finance/repeats/server/repeats";
import { today } from "@/shared/utils/date";

export default async function FinancePlanPage({
  searchParams,
}: PageProps<"/finance/plan">) {
  const [{ confirm }, repeats, budgets, accounts, categories] =
    await Promise.all([
      searchParams,
      readRepeats(),
      readBudgets(),
      readAccounts(),
      readCategories(),
    ]);

  return (
    <PlanPage
      today={today()}
      repeats={repeats}
      budgets={budgets}
      choices={{ accounts, categories }}
      confirmId={typeof confirm === "string" ? confirm : undefined}
    />
  );
}
