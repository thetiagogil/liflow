import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { PageMessage } from "@/shared/components/page-message";

/** Kept on the device by public/sw.js, and shown when there is no connection. */
export function OfflinePage() {
  const t = useTranslations("offline");

  return (
    <main>
      <PageMessage
        title={t("title")}
        detail={t("detail")}
        action={<Button href="/">{t("retry")}</Button>}
      />
    </main>
  );
}
