"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import type { Goal } from "../domain/goal";
import type { Areas } from "./area-field";
import { GoalForm } from "./goal-form";

type GoalEditorProps = { modules: Areas; goal: Goal };

/** The button that changes a goal, and its window. */
export function GoalEditor({ modules, goal }: GoalEditorProps) {
  const t = useTranslations("goals");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button look="soft" onClick={() => setOpen(true)}>
        {t("edit")}
      </Button>
      <Dialog title={t("editTitle")} open={open} onOpenChange={setOpen}>
        <GoalForm {...{ modules, goal }} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
