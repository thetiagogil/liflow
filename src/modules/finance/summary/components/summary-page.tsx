import { useTranslations } from "next-intl";

export function SummaryPage() {
  const t = useTranslations("finance");

  return (
    <>
      <h1 className="text-xl font-medium">{t("summary")}</h1>
      <p className="mt-2 text-muted">{t("noAccounts")}</p>
    </>
  );
}
