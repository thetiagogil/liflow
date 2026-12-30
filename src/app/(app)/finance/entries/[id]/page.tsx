import { notFound } from "next/navigation";
import { z } from "zod";
import { EntryPage } from "@/modules/finance/entries/components/entry-page";
import { readChoices } from "@/modules/finance/entries/server/choices";
import { readEntry } from "@/modules/finance/entries/server/entries";

export default async function FinanceEntryPage({
  params,
}: PageProps<"/finance/entries/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [entry, choices] = await Promise.all([readEntry(id), readChoices()]);
  if (!entry) notFound();

  return <EntryPage {...{ entry, choices }} />;
}
