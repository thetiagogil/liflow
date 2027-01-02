import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import { findNextDoses, type Vaccine } from "../domain/care";
import { AddCare } from "./add-care";
import { CareRow } from "./care-row";

type VaccinesPageProps = {
  /** The newest first. */
  vaccines: Vaccine[];
};

/** Vacinas: which ones do I have, and when is the next dose? */
export function VaccinesPage({ vaccines }: VaccinesPageProps) {
  const t = useTranslations("body.care.vaccines");
  const doses = findNextDoses(vaccines);

  return (
    <div>
      <PageHeader
        narrow
        title={t("title")}
        actions={<AddCare kind="vaccines" />}
      />
      {vaccines.length === 0 ? (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      ) : (
        <CardGrid>
          <Card title={t("coming")}>
            {doses.length > 0 ? (
              <ul>
                {doses.map((one) => (
                  <CareRow key={one.id} record={one} day={one.nextDay} />
                ))}
              </ul>
            ) : (
              <p className="text-muted">{t("noComing")}</p>
            )}
          </Card>
          <Card title={t("taken")}>
            <ul>
              {vaccines.map((one) => (
                <CareRow key={one.id} record={one} />
              ))}
            </ul>
          </Card>
        </CardGrid>
      )}
    </div>
  );
}
