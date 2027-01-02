import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { PageHeader } from "@/shared/components/page-header";
import type { AppModule } from "@/shared/module";
import { DeleteAccount } from "./delete-account";
import { ExportButton } from "./export-button";

type AccountPageProps = {
  email: string;
  /** What each module gives as a file of its own. */
  files: NonNullable<AppModule["files"]>;
  /** The cards of the modules. */
  children?: ReactNode;
};

/** Conta: what is mine here, and how do I take it with me? */
export function AccountPage({ email, files, children }: AccountPageProps) {
  const t = useTranslations();

  return (
    <div>
      <PageHeader narrow title={t("account.title")} detail={email} />
      <CardGrid layout="one">
        <Card
          title={t("account.export")}
          actions={<ExportButton files={files} />}
        >
          <p className="text-muted">{t("account.exportDetail")}</p>
        </Card>
        {children}
        <Card title={t("account.delete")} actions={<DeleteAccount />}>
          <p className="text-muted">{t("account.deleteDetail")}</p>
        </Card>
      </CardGrid>
    </div>
  );
}
