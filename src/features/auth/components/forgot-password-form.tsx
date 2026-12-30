"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
import { TextField } from "@/shared/components/text-field";
import { TextLink } from "@/shared/components/text-link";
import { sendPasswordLink } from "../actions/password";
import { AuthPage } from "./auth-page";
import { useProblemText } from "./use-problem-text";

export function ForgotPasswordForm() {
  const t = useTranslations("auth.forgotPassword");
  const problemText = useProblemText();
  const [result, action, isPending] = useActionState(sendPasswordLink, null);
  const [email, setEmail] = useState("");

  const back = (
    <div className="text-center">
      <TextLink href="/login">{t("back")}</TextLink>
    </div>
  );

  if (result === "sent") {
    return (
      <AuthPage title={t("sentTitle")} intro={t("sent")}>
        {back}
      </AuthPage>
    );
  }

  return (
    <AuthPage title={t("title")} intro={t("intro")}>
      <form action={action} className="flex flex-col gap-5">
        <TextField
          label={t("email")}
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onValueChange={setEmail}
        />
        <FormError>{problemText(result)}</FormError>
        <Button type="submit" wide disabled={isPending}>
          {t("submit")}
        </Button>
        {back}
      </form>
    </AuthPage>
  );
}
