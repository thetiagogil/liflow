"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import type { AppModule } from "@/shared/module";
import { useSave } from "@/shared/utils/use-save";
import { saveGoal } from "../actions/goals";
import type { Goal } from "../domain/goal";

export type GoalModules = Pick<AppModule, "name" | "colour">[];

type GoalEditorProps = {
  modules: GoalModules;
  /** The goal to change. Without it, the button adds one. */
  goal?: Goal;
};

/** The button that adds a goal, or changes this one, and its window. */
export function GoalEditor({ modules, goal }: GoalEditorProps) {
  const t = useTranslations("goals");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        look={goal ? "outline" : "main"}
        icon={goal ? undefined : "plus"}
        onClick={() => setOpen(true)}
      >
        {t(goal ? "edit" : "add")}
      </Button>
      <Dialog
        title={t(goal ? "editTitle" : "add")}
        open={open}
        onOpenChange={setOpen}
      >
        <GoalForm {...{ modules, goal }} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function GoalForm({
  modules,
  goal,
  onSaved,
}: GoalEditorProps & { onSaved: () => void }) {
  const t = useTranslations();
  const [name, setName] = useState(goal?.name ?? "");
  const [day, setDay] = useState(goal?.targetDay ?? "");
  const [module, setModule] = useState<string>(goal?.module ?? "");
  const { problem, isPending, submit } = useSave(saveGoal, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {goal && <input type="hidden" name="id" value={goal.id} />}
      <TextField
        label={t("goals.name")}
        name="name"
        autoComplete="off"
        maxLength={60}
        required
        value={name}
        onValueChange={setName}
      />
      <MoneyField
        label={t("goals.target")}
        name="target"
        required
        defaultCents={goal?.targetCents}
      />
      <TextField
        label={t("goals.day")}
        name="day"
        type="date"
        required
        value={day}
        onValueChange={setDay}
      />
      <SelectField
        label={t("goals.module")}
        name="module"
        options={[
          { value: "", label: t("goals.noModule") },
          ...modules.map((one) => ({ value: one.colour, label: t(one.name) })),
        ]}
        value={module}
        onValueChange={setModule}
      />
      <FormError>
        {problem ? t(`goals.problems.${problem}`) : undefined}
      </FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("goals.save")}
      </Button>
    </form>
  );
}
