"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { Dialog } from "@/shared/components/dialog";
import type { Areas } from "./area-field";
import { GoalForm } from "./goal-form";
import { HabitForm } from "./habit-form";

const kinds = ["goal", "habit"] as const;

/** The button that adds a goal or a habit, and its window. */
export function AddGoal({ modules }: { modules: Areas }) {
  const t = useTranslations("goals");
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<string>("goal");
  const onSaved = () => setOpen(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("addTitle")} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <ChoiceField
            label={t("kind")}
            name="kind"
            options={kinds.map((value) => ({
              value,
              label: t(`kinds.${value}`),
            }))}
            value={kind}
            onValueChange={setKind}
          />
          {kind === "goal" ? (
            <GoalForm {...{ modules, onSaved }} />
          ) : (
            <HabitForm {...{ modules, onSaved }} />
          )}
        </div>
      </Dialog>
    </>
  );
}
