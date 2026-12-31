"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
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
};

/** The fields of a workout, a pain or a medicine. */
export function RecordForm({ kind, day, record, onSaved }: RecordFormProps) {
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
      <TextField
        label={t("note")}
        name="note"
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
      <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
