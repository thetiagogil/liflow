import { getTranslations } from "next-intl/server";
import type { ModuleStart } from "@/shared/module";
import { AgreementForm } from "../components/agreement-form";
import type { BodyModule } from "../domain/agreement";
import { readAgreement } from "./agreement";

/** What one of the two modules asks before it opens, until the person agrees. */
export async function readStart(
  module: BodyModule,
): Promise<ModuleStart | null> {
  if (await readAgreement()) return null;
  const t = await getTranslations("body.agreement");

  return {
    title: t("title"),
    content: <AgreementForm opens={`/${module}`} />,
  };
}
