import { PeoplePage } from "@/modules/finance/people/components/people-page";
import { readPeople } from "@/modules/finance/people/server/people";

export default async function FinancePeoplePage() {
  return <PeoplePage people={await readPeople()} />;
}
