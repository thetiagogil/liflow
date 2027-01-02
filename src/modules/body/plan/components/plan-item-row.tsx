"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { ListRow } from "@/shared/components/list-row";
import { WeekdaysField } from "@/shared/components/weekdays-field";
import { useTick } from "@/shared/utils/use-tick";
import { showMinutes } from "../../shared/minutes";
import { endPlanItem, savePlanDays } from "../actions/plan";
import type { PlanItem } from "../domain/plan";
import { PlanItemForm } from "./plan-item-form";

type PlanItemRowProps = { item: PlanItem; logsWorkouts: boolean };

/**
 * Something of the plan with its days, which change with a tap. A window
 * changes the rest or takes it out.
 */
export function PlanItemRow({ item, logsWorkouts }: PlanItemRowProps) {
  const t = useTranslations("body.plan");
  const [open, setOpen] = useState(false);
  const [isLast, setIsLast] = useState(false);
  const { shown, hasFailed, tick } = useTick(
    item.days,
    savePlanDays.bind(null, item.id),
  );

  return (
    <>
      <ListRow
        title={item.title}
        detail={
          item.minutes
            ? t("detail", { time: showMinutes(item.minutes) })
            : undefined
        }
        action={
          <Button look="soft" about={item.title} onClick={() => setOpen(true)}>
            {t("change")}
          </Button>
        }
        below={
          <div className="flex flex-col gap-3 @3xl:max-w-113">
            <WeekdaysField
              label={item.title}
              name="days"
              chosen={shown}
              onChosenChange={(days) => {
                // Without any day, it would never show again.
                setIsLast(days.length === 0);
                if (days.length > 0) tick(days);
              }}
            />
            {(isLast || hasFailed) && (
              <FormError>
                {t(isLast ? "problems.days" : "problems.unavailable")}
              </FormError>
            )}
          </div>
        }
      />
      <Dialog
        title={t("editItem")}
        open={open}
        onOpenChange={setOpen}
        removal={{
          label: t("remove"),
          onDelete: endPlanItem.bind(null, item.id),
        }}
      >
        <PlanItemForm
          {...{ item, logsWorkouts }}
          onSaved={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
