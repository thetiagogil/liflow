"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { FormError } from "@/shared/components/form-error";
import { PageHeader } from "@/shared/components/page-header";
import { useSave } from "@/shared/utils/use-save";
import { agree } from "../actions/agreement";
import { trackNames } from "../domain/agreement";
import { firstAskDays } from "../domain/ask-days";
import { TrackFields } from "./track-fields";

/** What the body module shows until the person agrees to keep health data. */
export function AgreementPage() {
  const t = useTranslations("body");
  const [isAgreed, setIsAgreed] = useState(false);
  // The page of the day takes the place of this one by itself.
  const { problem, isPending, submit } = useSave(agree, () => {});

  return (
    <form onSubmit={submit}>
      <PageHeader title={t("agreement.title")} />
      <CardGrid>
        <Card title={t("agreement.data")}>
          <div className="flex flex-col gap-4">
            <p>{t("agreement.what")}</p>
            <p className="text-muted">{t("agreement.rights")}</p>
            <CheckboxField
              name="agree"
              label={t("agreement.agree")}
              checked={isAgreed}
              onCheckedChange={setIsAgreed}
            />
            <FormError>
              {problem ? t(`agreement.problems.${problem}`) : undefined}
            </FormError>
            <Button type="submit" size="large" wide disabled={isPending}>
              {t("agreement.start")}
            </Button>
          </div>
        </Card>
        <Card title={t("tracks.title")}>
          <TrackFields first={trackNames} askDays={firstAskDays} />
        </Card>
      </CardGrid>
    </form>
  );
}
