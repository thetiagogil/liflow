import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { PageMessage } from "@/shared/components/page-message";

/** For an address that does not exist, or something that was deleted. */
export function MissingPage() {
  const t = useTranslations("shell");

  return (
    <PageMessage
      title={t("missing.title")}
      detail={t("missing.detail")}
      action={<Button href="/">{t("back")}</Button>}
    />
  );
}
