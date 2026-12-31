"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { useSave } from "@/shared/utils/use-save";
import { saveTracks, takeBack } from "../actions/agreement";
import type { Track } from "../domain/agreement";
import type { AskDays } from "../domain/ask-days";
import { TrackFields } from "./track-fields";

type ManageButtonProps = { tracks: Track[]; askDays: AskDays };

/** What the person logs and when, and the way to take back the agreement. */
export function ManageButton({ tracks, askDays }: ManageButtonProps) {
  const t = useTranslations("body");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button look="soft" onClick={() => setOpen(true)}>
        {t("tracks.change")}
      </Button>
      <Dialog title={t("agreement.data")} open={open} onOpenChange={setOpen}>
        <TracksForm
          tracks={tracks}
          askDays={askDays}
          onSaved={() => setOpen(false)}
        />
        <div className="mt-5 flex justify-center">
          <ConfirmButton
            title={t("agreement.takeBackTitle")}
            detail={t("agreement.takeBackDetail")}
            onConfirm={takeBack}
          >
            {t("agreement.takeBack")}
          </ConfirmButton>
        </div>
      </Dialog>
    </>
  );
}

function TracksForm({
  tracks,
  askDays,
  onSaved,
}: ManageButtonProps & { onSaved: () => void }) {
  const t = useTranslations("body");
  const { problem, isPending, submit } = useSave(saveTracks, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">{t("tracks.title")}</h3>
        <p className="text-muted">{t("tracks.detail")}</p>
      </div>
      <TrackFields first={tracks} askDays={askDays} />
      <FormError>
        {problem ? t(`agreement.problems.${problem}`) : undefined}
      </FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
