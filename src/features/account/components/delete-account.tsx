"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { TextField } from "@/shared/components/text-field";
import { useSave } from "@/shared/utils/use-save";
import { deleteAccount } from "../actions/account";

/** Asks to type a word first, because nothing comes back. */
export function DeleteAccount() {
  const t = useTranslations("account");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button look="danger" onClick={() => setOpen(true)}>
        {t("delete")}
      </Button>
      <Dialog title={t("deleteTitle")} open={open} onOpenChange={setOpen}>
        <DeleteForm />
      </Dialog>
    </>
  );
}

function DeleteForm() {
  const t = useTranslations("account");
  const [word, setWord] = useState("");
  // It ends on the login page, so there is nothing to do after it.
  const { problem, isPending, submit } = useSave(deleteAccount, () => {});

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p className="text-muted">{t("deleteWarning")}</p>
      <TextField
        label={t("typeWord", { word: t("word") })}
        name="word"
        layout="above"
        autoComplete="off"
        required
        value={word}
        onValueChange={setWord}
      />
      <FormActions
        error={
          problem ? t(`problems.${problem}`, { word: t("word") }) : undefined
        }
      >
        <Button
          type="submit"
          look="dangerMain"
          size="large"
          wide
          disabled={isPending}
        >
          {t("deleteForever")}
        </Button>
      </FormActions>
    </form>
  );
}
