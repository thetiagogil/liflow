import type { Account } from "../../accounts/domain/account";
import type { Category } from "../../categories/domain/category";
import type { TripName } from "../../lists/domain/list";
import type { Person } from "../../people/domain/person";

/** What the form of an entry lets a person choose from. */
export type EntryChoices = {
  accounts: Account[];
  categories: Category[];
  people: Person[];
  trips: TripName[];
};
