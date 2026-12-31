import { getTranslations } from "next-intl/server";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { showDay } from "@/shared/utils/date";
import { readAgreement } from "../server/agreement";
import { ManageButton } from "./manage-button";

/** On the page Conta: what the person agreed to, and how to take it back. */
export async function HealthDataCard() {
  const t = await getTranslations("body.agreement");
  const agreement = await readAgreement();

  return (
    <Card
      title={t("data")}
      actions={
        agreement ? (
          <ManageButton tracks={agreement.tracks} askDays={agreement.askDays} />
        ) : (
          <Button look="soft" href="/fitness">
            {t("open")}
          </Button>
        )
      }
    >
      <p className="text-muted">
        {agreement
          ? t("agreedOn", { day: showDay(agreement.agreedOn).toLowerCase() })
          : t("notYet")}
      </p>
    </Card>
  );
}
