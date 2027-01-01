"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { ListRow } from "@/shared/components/list-row";
import { weekdays } from "@/shared/utils/date";
import { showMinutes } from "../../shared/minutes";
import { endPlanItem } from "../actions/plan";
import { findRange, type PlanItem } from "../domain/plan";
import { PlanItemForm } from "./plan-item-form";

type PlanItemRowProps = { item: PlanItem; logsWorkouts: boolean };

/** Something of the plan and its days. It opens the window that changes it. */
export function PlanItemRow({ item, logsWorkouts }: PlanItemRowProps) {
  const t = useTranslations("body.plan");
  const showDays = useShowDays();
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListRow
        title={item.title}
        detail={showDays(item.days)}
        value={item.minutes ? showMinutes(item.minutes) : undefined}
        onOpen={() => setOpen(true)}
      />
      <Dialog title={t("edit")} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <PlanItemForm
            {...{ item, logsWorkouts }}
            onSaved={() => setOpen(false)}
          />
          <div>
            <ConfirmButton
              title={t("removeTitle")}
              detail={t("removeDetail")}
              onConfirm={() => endPlanItem(item.id)}
            >
              {t("remove")}
            </ConfirmButton>
          </div>
        </div>
      </Dialog>
    </>
  );
}

/** Writes days as "Segunda a sexta" or "Segunda e quinta". */
function useShowDays() {
  const t = useTranslations();
  const format = useFormatter();

  return (days: PlanItem["days"]) => {
    if (days.length === weekdays.length) return t("body.plan.everyDay");

    const name = (day: PlanItem["days"][number]) =>
      t(`calendar.weekdays.${day}.long`);
    const range = findRange(days);
    const text = range
      ? t("body.plan.daysRange", {
          first: name(range[0]),
          last: name(range[1]),
        })
      : format.list(days.map(name));

    return text.charAt(0).toUpperCase() + text.slice(1);
  };
}
