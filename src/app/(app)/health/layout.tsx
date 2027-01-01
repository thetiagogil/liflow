import type { Viewport } from "next";
import { requireModule } from "@/features/shell/server/modules";
import { AgreementPage } from "@/modules/body/agreement/components/agreement-page";
import { readAgreement } from "@/modules/body/agreement/server/agreement";

/** The top of a phone, in the raspberry of this module. */
export const viewport: Viewport = { themeColor: "#c2255c" };

/** No page of the module opens before the person agrees. */
export default async function HealthLayout({
  children,
}: LayoutProps<"/health">) {
  await requireModule("health");

  return (await readAgreement()) ? children : <AgreementPage module="health" />;
}
