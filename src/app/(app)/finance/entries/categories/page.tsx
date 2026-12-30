import { CategoriesPage } from "@/modules/finance/categories/components/categories-page";
import { readCategories } from "@/modules/finance/categories/server/categories";

export default async function FinanceCategoriesPage() {
  return <CategoriesPage categories={await readCategories()} />;
}
