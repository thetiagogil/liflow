import { getTranslations } from "next-intl/server";
import { RenewPage } from "@/modules/body/agreement/components/renew-page";
import { coversCare } from "@/modules/body/agreement/server/agreement";
import { AppointmentsPage } from "@/modules/body/care/components/appointments-page";
import { readAppointments } from "@/modules/body/care/server/care";
import { today } from "@/shared/utils/date";

export default async function AppointmentsRoute() {
  if (!(await coversCare())) {
    const t = await getTranslations("body.care.appointments");
    return <RenewPage title={t("title")} />;
  }

  return (
    <AppointmentsPage today={today()} appointments={await readAppointments()} />
  );
}
