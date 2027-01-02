import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { PageHeader } from "@/shared/components/page-header";
import { categoryKinds, type Category } from "../domain/category";
import { AddCategory, CategoryRow } from "./category-editor";

export function CategoriesPage({ categories }: { categories: Category[] }) {
  const t = useTranslations("finance");

  return (
    <div>
      <PageHeader
        narrow
        back={{ label: t("entries.all"), href: "/finance/entries" }}
        title={t("categories.title")}
        actions={<AddCategory />}
      />
      <CardGrid>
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
      </CardGrid>
    </div>
  );
}
