"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { FormError } from "@/shared/components/form-error";
import { PageHeader } from "@/shared/components/page-header";
import { useSave } from "@/shared/utils/use-save";
import { renew } from "../actions/agreement";

/** What a page shows when the text a person agreed to didn't have it yet. */
export function RenewPage({ title }: { title: string }) {
  const t = useTranslations("body.agreement");
  const [isAgreed, setIsAgreed] = useState(false);
  // The page itself takes the place of this one.
  const { problem, isPending, submit } = useSave(renew, () => {});

  return (
    <form onSubmit={submit}>
      <PageHeader title={title} />
      <Card title={t("renewTitle")}>
        <div className="flex max-w-xl flex-col gap-4">
          <p>{t("renewWhat")}</p>
          <p>{t("what")}</p>
          <p className="text-muted">{t("rights")}</p>
          <CheckboxField
            name="agree"
            label={t("agree")}
            checked={isAgreed}
            onCheckedChange={setIsAgreed}
          />
          <FormError>
            {problem ? t(`problems.${problem}`) : undefined}
          </FormError>
          <Button type="submit" size="large" wide disabled={isPending}>
            {t("start")}
          </Button>
        </div>
      </Card>
    </form>
  );
}
