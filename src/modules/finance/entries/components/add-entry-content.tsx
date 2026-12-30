import { readAccounts } from "../../accounts/server/accounts";
import { readCategories } from "../../categories/server/categories";
import { readEntries } from "../server/entries";
import { AddEntry } from "./add-entry";

/** Reads what the form needs. The account of the last entry comes chosen. */
export async function AddEntryContent() {
  const [accounts, categories, [last]] = await Promise.all([
    readAccounts(),
    readCategories(),
    readEntries({ limit: 1 }),
  ]);
  const open = accounts.filter(({ isArchived }) => !isArchived);
  const first = open.find(({ id }) => id === last?.accountId) ?? open[0];

  return (
    <AddEntry
      accounts={accounts}
      categories={categories}
      firstAccountId={first?.id}
    />
  );
}
