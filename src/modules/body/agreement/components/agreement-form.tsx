"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { FormActions } from "@/shared/components/form-actions";
import { useSave } from "@/shared/utils/use-save";
import { agree } from "../actions/agreement";

/** Asks to keep health data. What to log is chosen later, on the page Conta. */
export function AgreementForm({ opens }: { opens?: string }) {
  const t = useTranslations("body.agreement");
  const router = useRouter();
  const [isAgreed, setIsAgreed] = useState(false);
  const { problem, isPending, submit } = useSave(agree, () => {
    if (opens) router.push(opens);
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p>{t("what")}</p>
      <p className="text-muted">{t("rights")}</p>
      <CheckboxField
        name="agree"
        label={t("agree")}
        checked={isAgreed}
        onCheckedChange={setIsAgreed}
      />
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("start")}
        </Button>
      </FormActions>
    </form>
  );
}
