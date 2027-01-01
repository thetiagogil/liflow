"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import type { BodyModule } from "../domain/agreement";
import { AgreementForm } from "./agreement-form";

/**
 * What one of the two modules shows before the person agrees, for who comes
 * by its address. A link opens the same window where it is: see `module.ts`.
 */
export function AgreementPage({ module }: { module: BodyModule }) {
  const t = useTranslations("body");
  const [open, setOpen] = useState(true);

  return (
    <div>
      <PageHeader title={t(module)} />
      <EmptyMessage
        boxed
        title={t("agreement.emptyTitle")}
        detail={t("agreement.emptyDetail")}
        action={
          <Button onClick={() => setOpen(true)}>{t("agreement.begin")}</Button>
        }
      />
      <Dialog title={t("agreement.title")} open={open} onOpenChange={setOpen}>
        <AgreementForm />
      </Dialog>
    </div>
  );
}
