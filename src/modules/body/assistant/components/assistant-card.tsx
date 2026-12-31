import { getFormatter, getTranslations } from "next-intl/server";
import { Card } from "@/shared/components/card";
import { showDay } from "@/shared/utils/date";
import { readAgreement } from "../../agreement/server/agreement";
import { readConnection } from "../server/connection";
import { AssistantButtons } from "./assistant-buttons";

/** On the page Conta: the assistant that can use the health data, if any. */
export async function AssistantCard() {
  // Without health data, there is nothing to share.
  if (!(await readAgreement())) return null;
  const t = await getTranslations("body.assistant");
  const format = await getFormatter();
  const connection = await readConnection();

  return (
    <Card title={t("title")}>
      <p className="text-muted">
        {connection
          ? t("connectedOn", {
              day: showDay(connection.agreedOn).toLowerCase(),
              may: format.list([
                t("can.read"),
                ...connection.may.map((ability) => t(`can.${ability}`)),
              ]),
            })
          : t("what")}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <AssistantButtons may={connection?.may ?? null} />
      </div>
    </Card>
  );
}
