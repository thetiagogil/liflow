import { EntriesPage } from "@/modules/finance/entries/components/entries-page";
import { readEntries } from "@/modules/finance/entries/server/entries";

const step = 100;

export default async function FinanceEntriesPage({
  searchParams,
}: PageProps<"/finance/entries">) {
  const { show } = await searchParams;
  // The database gives at most 1000 rows at a time.
  const limit = Math.min(Math.max(Number(show) || step, step), 900);
  const entries = await readEntries({ limit: limit + 1 });
  const hasMore = entries.length > limit && limit < 900;

  return (
    <EntriesPage
      entries={entries}
      moreHref={hasMore ? `/finance/entries?show=${limit + step}` : undefined}
    />
  );
}
