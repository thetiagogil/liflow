"use client";

import { useTranslations } from "next-intl";
import { useActionState, useSyncExternalStore } from "react";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
import { TextField } from "@/shared/components/text-field";
import { TextLink } from "@/shared/components/text-link";
import { changePassword } from "../actions/password";
import { shortestPassword } from "../domain/problems";
import { AuthPage } from "./auth-page";
import { useProblemText } from "./use-problem-text";

const neverChanges = () => () => {};

/** The part of the address after #, which only the browser can see. */
function useAddressHash() {
  return useSyncExternalStore(
    neverChanges,
    () => window.location.hash.slice(1),
    () => null,
  );
}

export function NewPasswordForm() {
  const t = useTranslations("auth.newPassword");
  const problemText = useProblemText();
  const [problem, action, isPending] = useActionState(changePassword, null);

  const hash = useAddressHash();
  const link = new URLSearchParams(hash ?? "");
  const accessToken = link.get("access_token");
  const refreshToken = link.get("refresh_token");
  const isOldLink =
    problem === "oldLink" || (hash !== null && !(accessToken && refreshToken));

  if (isOldLink) {
    return (
      <AuthPage title={t("title")} intro={problemText("oldLink")}>
        <div className="text-center">
          <TextLink href="/forgot-password">{t("askAgain")}</TextLink>
        </div>
      </AuthPage>
    );
  }

  return (
    <AuthPage title={t("title")}>
      <form action={action} className="flex flex-col gap-5">
        <input type="hidden" name="accessToken" value={accessToken ?? ""} />
        <input type="hidden" name="refreshToken" value={refreshToken ?? ""} />
        <TextField
          label={t("password")}
          name="password"
          type="password"
          autoComplete="new-password"
          hint={t("hint", { count: shortestPassword })}
          required
        />
        <FormError>{problemText(problem)}</FormError>
        <Button type="submit" wide disabled={isPending}>
          {t("submit")}
        </Button>
      </form>
    </AuthPage>
  );
}
