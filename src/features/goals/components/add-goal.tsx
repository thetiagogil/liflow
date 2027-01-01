"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import type { Areas } from "./area-field";
import { GoalForm } from "./goal-form";

/** The button that adds a goal, and its window. */
export function AddGoal({ modules }: { modules: Areas }) {
  const t = useTranslations("goals");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("addTitle")} open={open} onOpenChange={setOpen}>
        <GoalForm modules={modules} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
