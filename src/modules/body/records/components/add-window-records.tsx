"use client";

import { useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { useCloseDialog } from "@/shared/components/dialog-context";
import { readDayName, today } from "@/shared/utils/date";
import { CareForm } from "../../care/components/care-form";
import { careKinds, type CareKind } from "../../care/domain/care";
import type { RecordKind } from "../domain/record";
import { RecordForm } from "./record-form";

type AddKind = RecordKind | CareKind;

type AddWindowRecordsProps = {
  /** The first page of the module. */
  page: "/fitness" | "/health";
  /** What this person can add. */
  kinds: AddKind[];
};

/**
 * What one of the two modules puts in the add window of the app. Weight, sleep and
 * food are not added: they are filled in on the page of the day.
 */
export function AddWindowRecords({ page, kinds }: AddWindowRecordsProps) {
  const t = useTranslations("body");
  const close = useCloseDialog();
  const [chosen, setChosen] = useState(kinds[0]);
  const openDay = useSearchParams().get("day");
  // On the page of an earlier day, that is the day to add to.
  const day = usePathname() === page ? readDayName(openDay, today()) : today();
  const goToDay = (
    <Button look="soft" wide href={page} onClick={close}>
      {t("goToDay")}
    </Button>
  );

  return (
    <div className="flex flex-col gap-5">
      {kinds.length > 1 && chosen && (
        <ChoiceField
          label={t("records.what")}
          name="what"
          options={kinds.map((kind) => ({
            value: kind,
            label: isCare(kind)
              ? t(`care.${kind}.one`)
              : t(`records.${kind}.one`),
          }))}
          value={chosen}
          onValueChange={(value) => setChosen(value as AddKind)}
        />
      )}
      {chosen &&
        (isCare(chosen) ? (
          <CareForm key={chosen} kind={chosen} onSaved={close}>
            {goToDay}
          </CareForm>
        ) : (
          <RecordForm key={chosen} kind={chosen} day={day} onSaved={close}>
            {goToDay}
          </RecordForm>
        ))}
    </div>
  );
}

function isCare(kind: AddKind): kind is CareKind {
  return careKinds.some((one) => one === kind);
}
