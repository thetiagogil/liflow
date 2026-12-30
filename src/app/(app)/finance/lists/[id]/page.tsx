import { notFound } from "next/navigation";
import { z } from "zod";
import { readChoices } from "@/modules/finance/entries/server/choices";
import { readTripEntries } from "@/modules/finance/entries/server/entries";
import { ListPage } from "@/modules/finance/lists/components/list-page";
import { TripPage } from "@/modules/finance/lists/components/trip-page";
import {
  readFreeExpenses,
  readList,
  readTripDebts,
} from "@/modules/finance/lists/server/lists";

export default async function FinanceListPage({
  params,
}: PageProps<"/finance/lists/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [list, choices] = await Promise.all([readList(id), readChoices()]);
  if (!list) notFound();

  const { trip } = list;
  if (trip) {
    const [entries, debts] = await Promise.all([
      readTripEntries(id),
      readTripDebts(id),
    ]);

    return (
      <TripPage {...{ entries, debts, choices }} list={{ ...list, trip }} />
    );
  }

  return (
    <ListPage {...{ list, choices }} expenses={await readFreeExpenses()} />
  );
}
