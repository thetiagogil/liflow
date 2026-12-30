import { notFound } from "next/navigation";
import { z } from "zod";
import { EntriesPage } from "@/modules/finance/entries/components/entries-page";
import { readChoices } from "@/modules/finance/entries/server/choices";
import { readEntry } from "@/modules/finance/entries/server/entries";
import { readEntryList } from "@/modules/finance/entries/server/list";

export default async function FinanceEntryPage({
  params,
  searchParams,
}: PageProps<"/finance/entries/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [entry, choices, list] = await Promise.all([
    readEntry(id),
    readChoices(),
    readEntryList(await searchParams),
  ]);
  if (!entry) notFound();

  return <EntriesPage {...list} open={{ entry, choices }} />;
}
