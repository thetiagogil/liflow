import { ListsPage } from "@/modules/finance/lists/components/lists-page";
import { readLists } from "@/modules/finance/lists/server/lists";

export default async function FinanceListsPage() {
  return <ListsPage lists={await readLists()} />;
}
