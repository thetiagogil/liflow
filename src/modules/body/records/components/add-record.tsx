"use client";

import { useTranslations } from "next-intl";
import { useState, type ComponentProps } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import type { RecordKind } from "../domain/record";
import { RecordForm } from "./record-form";

type AddRecordProps = {
  kind: RecordKind;
  /** The day it starts with. */
  day: string;
} & Pick<ComponentProps<typeof Button>, "look" | "wide">;

/** The button that adds a workout, a pain or a medicine, and its window. */
export function AddRecord({ kind, day, ...button }: AddRecordProps) {
  const t = useTranslations("body.records");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button {...button} icon="plus" onClick={() => setOpen(true)}>
        {t(`${kind}.add`)}
      </Button>
      <Dialog title={t(`${kind}.add`)} open={open} onOpenChange={setOpen}>
        <RecordForm {...{ kind, day }} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
