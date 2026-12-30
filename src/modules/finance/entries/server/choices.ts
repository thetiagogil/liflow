import { readAccounts } from "../../accounts/server/accounts";
import { readCategories } from "../../categories/server/categories";
import { readTripNames } from "../../lists/server/lists";
import { readPeople } from "../../people/server/people";
import type { EntryChoices } from "../domain/choices";

export async function readChoices(): Promise<EntryChoices> {
  const [accounts, categories, people, trips] = await Promise.all([
    readAccounts(),
    readCategories(),
    readPeople(),
    readTripNames(),
  ]);

  return { accounts, categories, people, trips };
}
