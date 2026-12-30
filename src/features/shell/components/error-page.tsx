"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { PageMessage } from "@/shared/components/page-message";

/** For when a page breaks. `onRetry` reads it again. */
export function ErrorPage({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("shell.error");

  return (
    <PageMessage
      title={t("title")}
      detail={t("detail")}
      action={<Button onClick={onRetry}>{t("retry")}</Button>}
    />
  );
}
