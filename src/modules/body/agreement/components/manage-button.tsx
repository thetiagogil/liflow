"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { useSaveWithUndo } from "@/shared/utils/use-save";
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
      <Dialog
        title={t("agreement.data")}
        open={open}
        onOpenChange={setOpen}
        removal={{
          label: t("agreement.takeBack"),
          title: t("agreement.takeBackTitle"),
          detail: t("agreement.takeBackDetail"),
          inWords: true,
          onConfirm: takeBack,
        }}
      >
        <TracksForm
          tracks={tracks}
          askDays={askDays}
          onSaved={() => setOpen(false)}
        />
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
  const { problem, isPending, submit } = useSaveWithUndo(saveTracks, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">{t("tracks.title")}</h3>
        <p className="text-muted">{t("tracks.detail")}</p>
      </div>
      <TrackFields first={tracks} askDays={askDays} />
      <FormActions
        error={problem ? t(`agreement.problems.${problem}`) : undefined}
      >
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
