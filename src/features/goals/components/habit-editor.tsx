"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { deleteHabit } from "../actions/habits";
import type { Habit } from "../domain/habit";
import type { Areas } from "./area-field";
import { HabitForm } from "./habit-form";

type HabitEditorProps = { modules: Areas; habit: Habit };

/** The button that changes a habit or deletes it, and its window. */
export function HabitEditor({ modules, habit }: HabitEditorProps) {
  const t = useTranslations("goals.habits");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button look="soft" about={habit.name} onClick={() => setOpen(true)}>
        {t("edit")}
      </Button>
      <Dialog title={t("editTitle")} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <HabitForm {...{ modules, habit }} onSaved={() => setOpen(false)} />
          <div>
            <ConfirmButton
              title={t("deleteTitle")}
              detail={t("deleteDetail")}
              onConfirm={() => deleteHabit(habit.id)}
            >
              {t("delete")}
            </ConfirmButton>
          </div>
        </div>
      </Dialog>
    </>
  );
}
