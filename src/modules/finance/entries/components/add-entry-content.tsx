import { readChoices } from "../server/choices";
import { readEntries } from "../server/entries";
import { AddEntry } from "./add-entry";

/** Reads what the form needs. The account of the last entry comes chosen. */
export async function AddEntryContent() {
  const [choices, [last]] = await Promise.all([
    readChoices(),
    readEntries({ limit: 1 }),
  ]);
  const open = choices.accounts.filter(({ isArchived }) => !isArchived);
  const first = open.find(({ id }) => id === last?.accountId) ?? open[0];

  return <AddEntry choices={choices} firstAccountId={first?.id} />;
}
