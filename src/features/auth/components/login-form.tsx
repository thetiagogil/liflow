"use client";

import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { TextLink } from "@/shared/components/text-link";
import { logIn } from "../actions/session";
import type { ExamplePerson } from "../domain/example-people";
import { useProblemText } from "./use-problem-text";

type LoginFormProps = {
  /** Who can fill in the form. Empty, except on the development server. */
  examples: ExamplePerson[];
};

export function LoginForm({ examples }: LoginFormProps) {
  const t = useTranslations("auth.login");
  const problemText = useProblemText();
  const [problem, action, isPending] = useActionState(logIn, null);
  // Kept here, because a form is emptied after it is sent.
  const [email, setEmail] = useState("");
  const [example, setExample] = useState<ExamplePerson>();

  function fillIn(chosen: string) {
    const person = examples.find((one) => one.email === chosen);
    setExample(person);
    setEmail(person?.email ?? "");
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      {examples.length > 0 && (
        <SelectField
          label={t("example")}
          options={[
            { value: "", label: t("noExample") },
            ...examples.map((person) => ({
              value: person.email,
              label: t(person.has, { name: person.name }),
            })),
          ]}
          value={example?.email ?? ""}
          onValueChange={fillIn}
        />
      )}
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
        // Starts again with the password of the person who was chosen.
        key={example?.email}
        defaultValue={example?.password}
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
