import { readAccounts } from "../../accounts/server/accounts";
import { readCategories } from "../../categories/server/categories";
import { entriesHref, readFilters } from "../domain/filters";
import { readEntries, readTotals } from "./entries";

const step = 100;

/** Everything the list of Movimentos shows for what its address asks. */
export async function readEntryList(address: Record<string, unknown>) {
  const filters = readFilters(address);
  const limit = Math.max(Math.trunc(Number(address.show)) || step, step);
  const [entries, totals, accounts, categories] = await Promise.all([
    readEntries({ limit, filters }),
    readTotals(filters),
    readAccounts(),
    readCategories(),
  ]);

  return {
    entries,
    totals,
    filters,
    show: limit > step ? limit : undefined,
    accounts,
    categories,
    moreHref:
      totals.found > entries.length
        ? entriesHref(filters, limit + step)
        : undefined,
  };
}
