"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { useSave } from "@/shared/utils/use-save";
import { disconnect, saveAbilities } from "../actions/connection";
import type { Ability } from "../domain/abilities";
import { AbilityFields } from "./ability-fields";
import { ConnectForm } from "./connect-form";
import { NewKey } from "./new-key";

/** The buttons that connect, change and disconnect the assistant. */
export function AssistantButtons({ may }: { may: Ability[] | null }) {
  const t = useTranslations("body.assistant");
  const [open, setOpen] = useState(false);
  // It is only here, so closing the window forgets it.
  const [key, setKey] = useState<string | null>(null);

  function change(isOpen: boolean) {
    setOpen(isOpen);
    if (!isOpen) setKey(null);
  }

  return (
    <>
      <Button look="soft" onClick={() => setOpen(true)}>
        {t(may ? "change" : "connect")}
      </Button>
      {may && (
        <ConfirmButton
          title={t("disconnectTitle")}
          detail={t("disconnectDetail")}
          onConfirm={disconnect}
        >
          {t("disconnect")}
        </ConfirmButton>
      )}
      <Dialog
        title={t(key ? "ready" : may ? "change" : "connect")}
        open={open}
        onOpenChange={change}
      >
        {key ? (
          <NewKey value={key} />
        ) : may ? (
          <AbilitiesForm may={may} onSaved={() => setOpen(false)} />
        ) : (
          <ConnectForm onConnected={setKey} />
        )}
      </Dialog>
    </>
  );
}

type AbilitiesFormProps = { may: Ability[]; onSaved: () => void };

function AbilitiesForm({ may, onSaved }: AbilitiesFormProps) {
  const t = useTranslations("body");
  const { problem, isPending, submit } = useSave(saveAbilities, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <AbilityFields first={may} />
      <FormError>
        {problem ? t(`assistant.problems.${problem}`) : undefined}
      </FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
