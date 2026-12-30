import { readAccounts } from "../../accounts/server/accounts";
import { readCategories } from "../../categories/server/categories";
import { readPeople } from "../../people/server/people";
import type { EntryChoices } from "../domain/choices";

export async function readChoices(): Promise<EntryChoices> {
  const [accounts, categories, people] = await Promise.all([
    readAccounts(),
    readCategories(),
    readPeople(),
  ]);

  return { accounts, categories, people };
}
