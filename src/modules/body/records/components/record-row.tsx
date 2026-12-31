"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import type { IconName } from "@/shared/components/icon";
import { ListRow } from "@/shared/components/list-row";
import { Tile, type TileColour } from "@/shared/components/tile";
import { showDay } from "@/shared/utils/date";
import { showMinutes } from "../../shared/minutes";
import { deleteRecord } from "../actions/records";
import type { BodyRecord, RecordKind } from "../domain/record";
import { RecordForm } from "./record-form";

const looks: Record<RecordKind, { icon: IconName; colour: TileColour }> = {
  workouts: { icon: "workout", colour: "teal" },
  pains: { icon: "health", colour: "red" },
  medicines: { icon: "pill", colour: "violet" },
};

type RecordRowProps = {
  record: BodyRecord;
  /** For a list with several days. */
  showsDay?: boolean;
};

/** A workout, a pain or a medicine. It opens the window that changes it. */
export function RecordRow({ record, showsDay = false }: RecordRowProps) {
  const t = useTranslations("body.records");
  const [open, setOpen] = useState(false);
  const { kind, day, name, note } = record;

  return (
    <>
      <ListRow
        picture={<Tile {...looks[kind]} />}
        title={name}
        detail={[showsDay && showDay(day), note].filter(Boolean).join(". ")}
        value={
          record.kind === "workouts"
            ? showMinutes(record.minutes)
            : record.kind === "pains"
              ? t("scoreOf", { score: record.score })
              : record.time
        }
        onOpen={() => setOpen(true)}
      />
      <Dialog title={t(`${kind}.edit`)} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <RecordForm
            {...{ kind, day, record }}
            onSaved={() => setOpen(false)}
          />
          <div>
            <ConfirmButton
              title={t("deleteTitle")}
              detail={t("deleteDetail")}
              onConfirm={() => deleteRecord(kind, record.id)}
            >
              {t("delete")}
            </ConfirmButton>
          </div>
        </div>
      </Dialog>
    </>
  );
}
