import { EntriesPage } from "@/modules/finance/entries/components/entries-page";
import { readEntryList } from "@/modules/finance/entries/server/list";

export default async function FinanceEntriesPage({
  searchParams,
}: PageProps<"/finance/entries">) {
  return <EntriesPage {...await readEntryList(await searchParams)} />;
}
