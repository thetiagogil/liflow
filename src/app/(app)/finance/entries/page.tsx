import { readAccounts } from "@/modules/finance/accounts/server/accounts";
import { readCategories } from "@/modules/finance/categories/server/categories";
import { EntriesPage } from "@/modules/finance/entries/components/entries-page";
import {
  entriesHref,
  readFilters,
} from "@/modules/finance/entries/domain/filters";
import {
  readEntries,
  readTotals,
} from "@/modules/finance/entries/server/entries";

const step = 100;

export default async function FinanceEntriesPage({
  searchParams,
}: PageProps<"/finance/entries">) {
  const address = await searchParams;
  const filters = readFilters(address);
  const limit = Math.max(Math.trunc(Number(address.show)) || step, step);
  const [entries, totals, accounts, categories] = await Promise.all([
    readEntries({ limit, filters }),
    readTotals(filters),
    readAccounts(),
    readCategories(),
  ]);

  return (
    <EntriesPage
      {...{ entries, totals, filters, accounts, categories }}
      moreHref={
        totals.found > entries.length
          ? entriesHref(filters, limit + step)
          : undefined
      }
    />
  );
}
