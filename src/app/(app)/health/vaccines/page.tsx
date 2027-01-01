import { getTranslations } from "next-intl/server";
import { RenewPage } from "@/modules/body/agreement/components/renew-page";
import { coversCare } from "@/modules/body/agreement/server/agreement";
import { VaccinesPage } from "@/modules/body/care/components/vaccines-page";
import { readVaccines } from "@/modules/body/care/server/care";

export default async function VaccinesRoute() {
  if (!(await coversCare())) {
    const t = await getTranslations("body.care.vaccines");
    return <RenewPage title={t("title")} />;
  }

  return <VaccinesPage vaccines={await readVaccines()} />;
}
