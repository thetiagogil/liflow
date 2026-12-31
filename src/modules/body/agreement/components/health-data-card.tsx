import { getTranslations } from "next-intl/server";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { showDay } from "@/shared/utils/date";
import { takeBack } from "../actions/agreement";
import { readAgreement } from "../server/agreement";
import { TracksButton } from "./tracks-button";

/** On the page Conta: what the person agreed to, and how to take it back. */
export async function HealthDataCard() {
  const t = await getTranslations("body.agreement");
  const agreement = await readAgreement();

  return (
    <Card title={t("data")}>
      <p className="text-muted">
        {agreement
          ? t("agreedOn", { day: showDay(agreement.agreedOn).toLowerCase() })
          : t("notYet")}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        {agreement ? (
          <>
            <TracksButton
              tracks={agreement.tracks}
              askDays={agreement.askDays}
            />
            <ConfirmButton
              title={t("takeBackTitle")}
              detail={t("takeBackDetail")}
              onConfirm={takeBack}
            >
              {t("takeBack")}
            </ConfirmButton>
          </>
        ) : (
          <Button look="soft" href="/body">
            {t("open")}
          </Button>
        )}
      </div>
    </Card>
  );
}
