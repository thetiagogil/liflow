"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { FormError } from "@/shared/components/form-error";
import { TextField } from "@/shared/components/text-field";
import { today } from "@/shared/utils/date";
import { useSave } from "@/shared/utils/use-save";
import { saveCare } from "../actions/care";
import type { CareKind, CareRecord } from "../domain/care";

type CareFormProps = {
  kind: CareKind;
  /** The one to change. Without it, the form adds one. */
  record?: CareRecord;
  onSaved: () => void;
};

/** The fields of an appointment or a vaccine. */
export function CareForm({ kind, record, onSaved }: CareFormProps) {
  const t = useTranslations("body.care");
  const { problem, isPending, submit } = useSave(saveCare, onSaved);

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
      <TextField
        label={t("day")}
        name="day"
        type="date"
        required
        // An appointment is usually another day, so it is always chosen.
        defaultValue={record?.day ?? (kind === "vaccines" ? today() : "")}
      />
      {kind === "appointments" ? (
        <>
          <TextField
            label={t("time")}
            name="time"
            type="time"
            defaultValue={record?.kind === "appointments" ? record.time : ""}
          />
          <TextField
            label={t("place")}
            name="place"
            maxLength={100}
            defaultValue={record?.kind === "appointments" ? record.place : ""}
          />
        </>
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
      <TextField
        label={t("note")}
        name="note"
        hint={t(`${kind}.noteHint`)}
        maxLength={500}
        defaultValue={record?.note}
      />
      <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
