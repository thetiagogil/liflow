"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { useSave } from "@/shared/utils/use-save";
import { saveTracks } from "../actions/agreement";
import type { Track } from "../domain/agreement";
import type { AskDays } from "../domain/ask-days";
import { TrackFields } from "./track-fields";

type TracksButtonProps = { tracks: Track[]; askDays: AskDays };

/** The button that changes what the person logs and when, and its window. */
export function TracksButton({ tracks, askDays }: TracksButtonProps) {
  const t = useTranslations("body.tracks");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button look="soft" onClick={() => setOpen(true)}>
        {t("change")}
      </Button>
      <Dialog title={t("title")} open={open} onOpenChange={setOpen}>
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
}: TracksButtonProps & { onSaved: () => void }) {
  const t = useTranslations("body");
  const { problem, isPending, submit } = useSave(saveTracks, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p className="text-muted">{t("tracks.detail")}</p>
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
