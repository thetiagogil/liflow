import { AgreementPage } from "@/modules/body/agreement/components/agreement-page";
import { readAgreement } from "@/modules/body/agreement/server/agreement";

/** No page of the body module opens before the person agrees. */
export default async function BodyLayout({ children }: LayoutProps<"/body">) {
  return (await readAgreement()) ? children : <AgreementPage />;
}
