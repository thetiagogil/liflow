import { notFound } from "next/navigation";
import { z } from "zod";
import { readChoices } from "@/modules/finance/entries/server/choices";
import { ListPage } from "@/modules/finance/lists/components/list-page";
import {
  readFreeExpenses,
  readList,
} from "@/modules/finance/lists/server/lists";

export default async function FinanceListPage({
  params,
}: PageProps<"/finance/lists/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [list, choices, expenses] = await Promise.all([
    readList(id),
    readChoices(),
    readFreeExpenses(),
  ]);
  if (!list) notFound();

  return <ListPage {...{ list, choices, expenses }} />;
}
