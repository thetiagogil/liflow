"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { FormActions } from "@/shared/components/form-actions";
import { useSave } from "@/shared/utils/use-save";
import { connect } from "../actions/connection";
import { AbilityFields } from "./ability-fields";

type ConnectFormProps = { onConnected: (key: string) => void };

/** The yes to share health data with an assistant, and what it may do. */
export function ConnectForm({ onConnected }: ConnectFormProps) {
  const t = useTranslations("body.assistant");
  const [isAgreed, setIsAgreed] = useState(false);
  const { problem, isPending, submit } = useSave(
    async (form) => {
      const result = await connect(form);
      if ("problem" in result) return result.problem;
      onConnected(result.key);
      return null;
    },
    () => {},
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <AbilityFields first={[]} />
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">{t("shared")}</h3>
        <p className="text-muted">{t("sharedDetail")}</p>
        <p className="text-muted">{t("kept")}</p>
      </div>
      <CheckboxField
        name="agree"
        label={t("agree")}
        checked={isAgreed}
        onCheckedChange={setIsAgreed}
      />
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("continue")}
        </Button>
      </FormActions>
    </form>
  );
}
