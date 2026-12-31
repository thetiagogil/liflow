"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { useCloseDialog } from "@/shared/components/dialog";
import { today } from "@/shared/utils/date";
import type { RecordKind } from "../domain/record";
import { RecordForm } from "./record-form";

type AddWindowRecordsProps = {
  /** The ones this person logs. */
  kinds: RecordKind[];
};

/**
 * What the body module puts in the add window of the app. Weight, sleep and
 * food are not added: they are filled in on the page of the day.
 */
export function AddWindowRecords({ kinds }: AddWindowRecordsProps) {
  const t = useTranslations("body");
  const close = useCloseDialog();
  const [chosen, setChosen] = useState(kinds[0]);

  return (
    <div className="flex flex-col gap-5">
      {kinds.length > 1 && chosen && (
        <ChoiceField
          label={t("records.what")}
          name="what"
          options={kinds.map((kind) => ({
            value: kind,
            label: t(`records.${kind}.one`),
          }))}
          value={chosen}
          onValueChange={(value) => setChosen(value as RecordKind)}
        />
      )}
      {chosen && (
        <RecordForm key={chosen} kind={chosen} day={today()} onSaved={close} />
      )}
      <Button look="outline" wide href="/body" onClick={close}>
        {t("goToDay")}
      </Button>
    </div>
  );
}
