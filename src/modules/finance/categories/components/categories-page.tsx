import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { PageHeader } from "@/shared/components/page-header";
import { categoryKinds, type Category } from "../domain/category";
import { AddCategory, CategoryRow } from "./category-editor";

export function CategoriesPage({ categories }: { categories: Category[] }) {
  const t = useTranslations("finance");

  return (
    <div className="max-w-2xl">
      <PageHeader
        back={{ label: t("entries.all"), href: "/finance/entries" }}
        title={t("categories.title")}
        actions={<AddCategory />}
      />
      <div className="flex flex-col gap-8">
        {categoryKinds.map((kind) => (
          <Card key={kind} title={t(`categories.plural.${kind}`)}>
            <ul>
              {categories
                .filter((category) => category.kind === kind)
                .map((category) => (
                  <CategoryRow key={category.id} category={category} />
                ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
