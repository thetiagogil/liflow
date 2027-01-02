import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
import {
  pickNewest,
  splitAppointments,
  type Appointment,
} from "../domain/care";
import { AddCare } from "./add-care";
import { CareRow } from "./care-row";

type AppointmentsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  appointments: Appointment[];
};

/** Consultas: when is the next one, and when was the last? */
export function AppointmentsPage({
  today,
  appointments,
}: AppointmentsPageProps) {
  const t = useTranslations("body.care");
  const { coming, past } = splitAppointments(appointments, today);

  return (
    <div>
      <PageHeader
        narrow
        title={t("appointments.title")}
        actions={<AddCare kind="appointments" />}
      />
      {appointments.length === 0 ? (
        <EmptyMessage
          boxed
          title={t("appointments.emptyTitle")}
          detail={t("appointments.emptyDetail")}
        />
      ) : (
        <CardGrid>
          <Card title={t("appointments.coming")}>
            {coming.length > 0 ? (
              <ul>
                {coming.map((one) => (
                  <CareRow key={one.id} record={one} />
                ))}
              </ul>
            ) : (
              <p className="text-muted">{t("appointments.noComing")}</p>
            )}
          </Card>
          {past.length > 0 && (
            <Card title={t("last")}>
              <ul>
                {pickNewest(past).map(({ id, name, day }) => (
                  <ListRow key={id} title={name} detail={showDay(day)} />
                ))}
              </ul>
            </Card>
          )}
          {past.length > 0 && (
            <Card title={t("appointments.past")}>
              <ul>
                {past.map((one) => (
                  <CareRow key={one.id} record={one} />
                ))}
              </ul>
            </Card>
          )}
        </CardGrid>
      )}
    </div>
  );
}
