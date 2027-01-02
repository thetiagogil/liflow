import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { PageHeader } from "@/shared/components/page-header";
import type { PlanItem } from "../domain/plan";
import { AddPlanItem } from "./add-plan-item";
import { PlanItemRow } from "./plan-item-row";

type EditPlanPageProps = {
  /** The plan as it is now. */
  items: PlanItem[];
  logsWorkouts: boolean;
};

/** Editar plano: what do I want to do each week, and on which days? */
export function EditPlanPage({ items, logsWorkouts }: EditPlanPageProps) {
  const t = useTranslations("body.plan");

  return (
    <div>
      <PageHeader
        title={t("edit")}
        back={{ label: t("title"), href: "/fitness/plan" }}
      />
      <Card title={t("everyWeek")}>
        {items.length > 0 ? (
          <ul className="mb-3">
            {items.map((item) => (
              // A change makes a new one with the same place in the list.
              <PlanItemRow
                key={`${item.addedAt} ${item.title}`}
                {...{ item, logsWorkouts }}
              />
            ))}
          </ul>
        ) : (
          <p className="mb-4 text-muted">{t("emptyDetail")}</p>
        )}
        <AddPlanItem />
      </Card>
    </div>
  );
}
