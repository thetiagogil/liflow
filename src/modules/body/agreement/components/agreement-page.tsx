"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { Dialog } from "@/shared/components/dialog";
import { EmptyMessage } from "@/shared/components/empty-message";
import { FormActions } from "@/shared/components/form-actions";
import { PageHeader } from "@/shared/components/page-header";
import { useSave } from "@/shared/utils/use-save";
import { agree } from "../actions/agreement";
import { trackNames, type BodyModule } from "../domain/agreement";
import { firstAskDays } from "../domain/ask-days";
import { TrackFields } from "./track-fields";

/**
 * What one of the two modules shows until the person agrees to keep health
 * data. The window that asks opens with the module, and can be closed.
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

function AgreementForm() {
  const t = useTranslations("body");
  const [isAgreed, setIsAgreed] = useState(false);
  // The page of the module takes the place of this one by itself.
  const { problem, isPending, submit } = useSave(agree, () => {});

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p>{t("agreement.what")}</p>
      <p className="text-muted">{t("agreement.rights")}</p>
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">{t("tracks.title")}</h3>
        <TrackFields first={trackNames} askDays={firstAskDays} />
      </div>
      <CheckboxField
        name="agree"
        label={t("agreement.agree")}
        checked={isAgreed}
        onCheckedChange={setIsAgreed}
      />
      <FormActions
        error={problem ? t(`agreement.problems.${problem}`) : undefined}
      >
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("agreement.start")}
        </Button>
      </FormActions>
    </form>
  );
}
