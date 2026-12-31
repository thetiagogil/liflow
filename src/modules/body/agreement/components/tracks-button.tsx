"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { useSave } from "@/shared/utils/use-save";
import { saveTracks } from "../actions/agreement";
import type { Track } from "../domain/agreement";
import { TrackFields } from "./track-fields";

type TracksButtonProps = { tracks: Track[] };

/** The button that changes what the person logs, and its window. */
export function TracksButton({ tracks }: TracksButtonProps) {
  const t = useTranslations("body.tracks");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button look="outline" onClick={() => setOpen(true)}>
        {t("change")}
      </Button>
      <Dialog title={t("title")} open={open} onOpenChange={setOpen}>
        <TracksForm tracks={tracks} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function TracksForm({
  tracks,
  onSaved,
}: TracksButtonProps & { onSaved: () => void }) {
  const t = useTranslations("body");
  const { problem, isPending, submit } = useSave(saveTracks, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p className="text-muted">{t("tracks.detail")}</p>
      <TrackFields first={tracks} />
      <FormError>
        {problem ? t(`agreement.problems.${problem}`) : undefined}
      </FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
