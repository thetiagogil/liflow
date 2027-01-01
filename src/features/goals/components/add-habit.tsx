"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import type { Areas } from "./area-field";
import { HabitForm } from "./habit-form";

/** The button that adds a habit, and its window. */
export function AddHabit({ modules }: { modules: Areas }) {
  const t = useTranslations("goals.habits");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("addTitle")} open={open} onOpenChange={setOpen}>
        <HabitForm modules={modules} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
