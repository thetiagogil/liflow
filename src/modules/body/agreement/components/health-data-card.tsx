import { getTranslations } from "next-intl/server";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { showDay } from "@/shared/utils/date";
import type { ModuleColour } from "@/shared/module";
import { readAgreement } from "../server/agreement";
import { ManageButton } from "./manage-button";

/** On the page Conta: what the person agreed to, and how to take it back. */
export async function HealthDataCard({ on }: { on: ModuleColour[] }) {
  const t = await getTranslations("body.agreement");
  const agreement = await readAgreement();
  // The yes is asked for in the first of the two that is on.
  const open = (["fitness", "health"] as const).find((one) => on.includes(one));

  return (
    <Card
      title={t("data")}
      actions={
        agreement ? (
          <ManageButton tracks={agreement.tracks} askDays={agreement.askDays} />
        ) : (
          open && (
            <Button look="soft" href={`/${open}`}>
              {t(`open.${open}`)}
            </Button>
          )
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
