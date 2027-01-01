"use client";

import { NoteField } from "@/shared/components/note-field";
import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Button } from "@/shared/components/button";
import { FormActions } from "@/shared/components/form-actions";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { useSave } from "@/shared/utils/use-save";
import { saveRecord } from "../actions/records";
import type { BodyRecord, RecordKind } from "../domain/record";

type RecordFormProps = {
  kind: RecordKind;
  /** The day it starts with. */
  day: string;
  /** The one to change. Without it, the form adds one. */
  record?: BodyRecord;
  onSaved: () => void;
  /** Something else below the fields. */
  children?: ReactNode;
};

/** The fields of a workout, a pain or a medicine. */
export function RecordForm({
  kind,
  day,
  record,
  onSaved,
  children,
}: RecordFormProps) {
  const t = useTranslations("body.records");
  const [score, setScore] = useState(
    record?.kind === "pains" ? String(record.score) : "",
  );
  const [now] = useState(() => new Date().toTimeString().slice(0, 5));
  const { problem, isPending, submit } = useSave(saveRecord, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <input type="hidden" name="kind" value={kind} />
      {record && <input type="hidden" name="id" value={record.id} />}
      <Fields>
        <TextField
          label={t(`${kind}.name`)}
          name="name"
          placeholder={t(`${kind}.example`)}
          maxLength={60}
          required
          defaultValue={record?.name}
        />
        {kind === "workouts" && (
          <TextField
            label={t("minutes")}
            name="minutes"
            suffix="min"
            inputMode="numeric"
            required
            defaultValue={
              record?.kind === "workouts" ? String(record.minutes) : undefined
            }
          />
        )}
        {kind === "pains" && (
          <SelectField
            label={t("score")}
            name="score"
            required
            options={[
              { value: "", label: t("choose") },
              ...Array.from({ length: 11 }, (_, index) => ({
                value: String(index),
                label: String(index),
              })),
            ]}
            value={score}
            onValueChange={setScore}
          />
        )}
        {kind === "medicines" && (
          <TextField
            label={t("time")}
            name="time"
            type="time"
            required
            defaultValue={record?.kind === "medicines" ? record.time : now}
          />
        )}
        <NoteField
          label={t("note")}
          hint={t(`${kind}.noteHint`)}
          maxLength={500}
          defaultValue={record?.note}
        />
        <TextField
          label={t("day")}
          name="day"
          type="date"
          required
          defaultValue={record?.day ?? day}
        />
      </Fields>
      {children}
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
