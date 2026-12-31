"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { PlanItemForm } from "./plan-item-form";

/** The button that adds something to the plan, and its window. */
export function AddPlanItem({ logsWorkouts }: { logsWorkouts: boolean }) {
  const t = useTranslations("body.plan");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("addTitle")} open={open} onOpenChange={setOpen}>
        <PlanItemForm
          logsWorkouts={logsWorkouts}
          onSaved={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
