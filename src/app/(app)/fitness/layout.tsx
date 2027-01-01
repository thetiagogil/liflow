import type { Viewport } from "next";
import { requireModule } from "@/features/shell/server/modules";
import { AgreementPage } from "@/modules/body/agreement/components/agreement-page";
import { readAgreement } from "@/modules/body/agreement/server/agreement";

/** The top of a phone, in the teal of this module. */
export const viewport: Viewport = { themeColor: "#087080" };

/** No page of the module opens before the person agrees. */
export default async function FitnessLayout({
  children,
}: LayoutProps<"/fitness">) {
  await requireModule("fitness");

  return (await readAgreement()) ? (
    children
  ) : (
    <AgreementPage module="fitness" />
  );
}
