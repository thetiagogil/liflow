"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { ListRow } from "@/shared/components/list-row";
import { showDay } from "@/shared/utils/date";
import { deleteCare } from "../actions/care";
import type { CareRecord } from "../domain/care";
import { CareForm } from "./care-form";

type CareRowProps = {
  record: CareRecord;
  /** The day it shows, when it is not its own, such as the next dose. */
  day?: string;
};

/** An appointment or a vaccine. It opens the window that changes it. */
export function CareRow({ record, day = record.day }: CareRowProps) {
  const t = useTranslations("body.care");
  const [open, setOpen] = useState(false);
  const { kind, id, name, note } = record;
  const isVisit = kind === "appointments";

  return (
    <>
      <ListRow
        title={name}
        detail={[showDay(day), isVisit && record.place, note]
          .filter(Boolean)
          .join(". ")}
        value={(isVisit && record.time) || undefined}
        onOpen={() => setOpen(true)}
      />
      <Dialog title={t(`${kind}.edit`)} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <CareForm {...{ kind, record }} onSaved={() => setOpen(false)} />
          <div>
            <ConfirmButton
              title={t(`${kind}.deleteTitle`)}
              detail={t(`${kind}.deleteDetail`)}
              onConfirm={() => deleteCare(kind, id)}
            >
              {t("delete")}
            </ConfirmButton>
          </div>
        </div>
      </Dialog>
    </>
  );
}
