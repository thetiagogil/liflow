"use client";

import { NoteField } from "@/shared/components/note-field";
import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/shared/components/button";
import { FormActions } from "@/shared/components/form-actions";
import { TextField } from "@/shared/components/text-field";
import { today } from "@/shared/utils/date";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import { saveCare } from "../actions/care";
import type { CareKind, CareRecord } from "../domain/care";

type CareFormProps = {
  kind: CareKind;
  /** The one to change. Without it, the form adds one. */
  record?: CareRecord;
  onSaved: () => void;
  /** Something else below the fields. */
  children?: ReactNode;
};

/** The fields of an appointment or a vaccine. */
export function CareForm({ kind, record, onSaved, children }: CareFormProps) {
  const t = useTranslations("body.care");
  const { problem, isPending, submit } = useSaveWithUndo(saveCare, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <input type="hidden" name="kind" value={kind} />
      {record && <input type="hidden" name="id" value={record.id} />}
      <TextField
        label={t(`${kind}.name`)}
        name="name"
        placeholder={t(`${kind}.example`)}
        maxLength={60}
        required
        defaultValue={record?.name}
      />
      <Fields short={kind === "appointments"}>
        <TextField
          label={t("day")}
          name="day"
          type="date"
          required
          // An appointment is usually another day, so it is always chosen.
          defaultValue={record?.day ?? (kind === "vaccines" ? today() : "")}
        />
        {kind === "appointments" ? (
          <TextField
            label={t("time")}
            name="time"
            type="time"
            defaultValue={record?.kind === "appointments" ? record.time : ""}
          />
        ) : (
          <TextField
            label={t("vaccines.next")}
            name="next"
            type="date"
            defaultValue={
              record?.kind === "vaccines" ? (record.nextDay ?? "") : ""
            }
          />
        )}
      </Fields>
      {kind === "appointments" && (
        <TextField
          label={t("place")}
          name="place"
          maxLength={100}
          defaultValue={record?.kind === "appointments" ? record.place : ""}
        />
      )}
      <NoteField
        label={t("note")}
        hint={t(`${kind}.noteHint`)}
        maxLength={500}
        defaultValue={record?.note}
      />
      {children}
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
