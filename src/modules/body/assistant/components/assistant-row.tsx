"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { ListRow } from "@/shared/components/list-row";
import { Tile } from "@/shared/components/tile";
import { useSave } from "@/shared/utils/use-save";
import { disconnect, saveAbilities } from "../actions/connection";
import type { Ability } from "../domain/abilities";
import { AbilityFields } from "./ability-fields";
import { ConnectForm } from "./connect-form";
import { NewKey } from "./new-key";

/** Claude in the list of connectors, with the window that connects it. */
export function AssistantRow({ may }: { may: Ability[] | null }) {
  const t = useTranslations("body.assistant");
  const format = useFormatter();
  const [open, setOpen] = useState(false);
  // It is only here, so closing the window forgets it.
  const [key, setKey] = useState<string | null>(null);

  function change(isOpen: boolean) {
    setOpen(isOpen);
    if (!isOpen) setKey(null);
  }

  return (
    <>
      <ListRow
        picture={<Tile icon="claude" colour="claude" />}
        title={t("name")}
        detail={
          may
            ? t("connected", {
                may: format.list([
                  t("can.read"),
                  ...may.map((ability) => t(`can.${ability}`)),
                ]),
              })
            : t("what")
        }
        action={
          <Button look="soft" onClick={() => setOpen(true)}>
            {t(may ? "manage" : "connect")}
          </Button>
        }
      />
      <Dialog
        title={t(key ? "stepsTitle" : may ? "name" : "connectTitle")}
        open={open}
        onOpenChange={change}
        removal={
          may && !key
            ? {
                label: t("disconnect"),
                title: t("disconnectTitle"),
                detail: t("disconnectDetail"),
                inWords: true,
                onConfirm: async () => {
                  await disconnect();
                  change(false);
                },
              }
            : undefined
        }
      >
        {key ? (
          <NewKey value={key} onDone={() => change(false)} />
        ) : may ? (
          <ManageForm may={may} onDone={() => setOpen(false)} />
        ) : (
          <ConnectForm onConnected={setKey} />
        )}
      </Dialog>
    </>
  );
}

type ManageFormProps = { may: Ability[]; onDone: () => void };

function ManageForm({ may, onDone }: ManageFormProps) {
  const t = useTranslations("body");
  const { problem, isPending, submit } = useSave(saveAbilities, onDone);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <AbilityFields first={may} />
      <FormActions
        error={problem ? t(`assistant.problems.${problem}`) : undefined}
      >
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
