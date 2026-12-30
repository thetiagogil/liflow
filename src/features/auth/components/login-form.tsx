"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
import { TextField } from "@/shared/components/text-field";
import { TextLink } from "@/shared/components/text-link";
import { logIn } from "../actions/session";
import { useProblemText } from "./use-problem-text";

export function LoginForm() {
  const t = useTranslations("auth.login");
  const problemText = useProblemText();
  const [problem, action, isPending] = useActionState(logIn, null);
  // Kept here, because a form is emptied after it is sent.
  const [email, setEmail] = useState("");

  return (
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
      <TextField
        label={t("password")}
        name="password"
        type="password"
        autoComplete="current-password"
        required
        link={
          <TextLink size="small" href="/forgot-password">
            {t("forgot")}
          </TextLink>
        }
      />
      <FormError>{problemText(problem)}</FormError>
      <Button type="submit" wide disabled={isPending}>
        {t("submit")}
      </Button>
    </form>
  );
}
