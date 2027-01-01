import { ListsPage } from "@/modules/finance/lists/components/lists-page";
import { readLists } from "@/modules/finance/lists/server/lists";
import { today } from "@/shared/utils/date";

export default async function FinanceListsPage() {
  return <ListsPage today={today()} lists={await readLists()} />;
}
