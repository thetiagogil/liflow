import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { PageHeader } from "@/shared/components/page-header";
import type { AppModule } from "@/shared/module";
import { DeleteAccount } from "./delete-account";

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
      <PageHeader
        title={t("account.title")}
        actions={<p className="wrap-anywhere text-muted">{email}</p>}
      />
      <CardGrid>
        <Card title={t("account.export")}>
          <p className="text-muted">{t("account.exportDetail")}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button look="outline" href="/account/export" download>
              {t("account.exportAll")}
            </Button>
            {files.map(({ name, href }) => (
              <Button key={href} look="outline" href={href} download>
                {t(name)}
              </Button>
            ))}
          </div>
        </Card>
        {children}
        <Card title={t("account.delete")}>
          <p className="text-muted">{t("account.deleteDetail")}</p>
          <div className="mt-3">
            <DeleteAccount />
          </div>
        </Card>
      </CardGrid>
    </div>
  );
}
