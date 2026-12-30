import { readPastEntries } from "../../one-line/server/past-entries";
import { readChoices } from "../server/choices";
import { readEntries } from "../server/entries";
import { AddEntry } from "./add-entry";

/** Reads what the form needs. The account of the last entry comes chosen. */
export async function AddEntryContent() {
  const [choices, [last], past] = await Promise.all([
    readChoices(),
    readEntries({ limit: 1 }),
    readPastEntries(),
  ]);
  const open = choices.accounts.filter(({ isArchived }) => !isArchived);
  const first = open.find(({ id }) => id === last?.accountId) ?? open[0];

  return <AddEntry choices={choices} firstAccountId={first?.id} past={past} />;
}
