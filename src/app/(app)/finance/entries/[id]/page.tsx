import { notFound } from "next/navigation";
import { z } from "zod";
import { readAccounts } from "@/modules/finance/accounts/server/accounts";
import { readCategories } from "@/modules/finance/categories/server/categories";
import { EntryPage } from "@/modules/finance/entries/components/entry-page";
import { readEntry } from "@/modules/finance/entries/server/entries";

export default async function FinanceEntryPage({
  params,
}: PageProps<"/finance/entries/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [entry, accounts, categories] = await Promise.all([
    readEntry(id),
    readAccounts(),
    readCategories(),
  ]);
  if (!entry) notFound();

  return <EntryPage {...{ entry, accounts, categories }} />;
}
