import { getTranslations } from "next-intl/server";
import { Card } from "@/shared/components/card";
import { readAgreement } from "../../agreement/server/agreement";
import { readConnection } from "../server/connection";
import { AssistantRow } from "./assistant-row";

/** On the page Conta: what can use the health data from outside the app. */
export async function AssistantCard() {
  // Without health data, there is nothing to share.
  if (!(await readAgreement())) return null;
  const t = await getTranslations("body.assistant");
  const connection = await readConnection();

  return (
    <Card title={t("title")}>
      <ul>
        <AssistantRow may={connection?.may ?? null} />
      </ul>
    </Card>
  );
}
