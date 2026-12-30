import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";

/** Kept on the device by public/sw.js, and shown when there is no connection. */
export function OfflinePage() {
  const t = useTranslations("offline");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <h1 className="text-xl font-medium">{t("title")}</h1>
      <p className="mt-2 mb-6 max-w-xs text-muted">{t("detail")}</p>
      <Button href="/">{t("retry")}</Button>
    </main>
  );
}
