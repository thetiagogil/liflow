"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { ListRow } from "@/shared/components/list-row";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { Tile } from "@/shared/components/tile";
import { showCents } from "@/shared/utils/money";
import { useSave } from "@/shared/utils/use-save";
import type { Category } from "../../categories/domain/category";
import { findLook } from "../../categories/domain/look";
import { deleteBudget, saveBudget } from "../actions/budgets";
import type { Budget } from "../domain/limits";

type BudgetsCardProps = { budgets: Budget[]; categories: Category[] };

/** The monthly limits, on Plano. Resumo compares them with what was spent. */
export function BudgetsCard({ budgets, categories }: BudgetsCardProps) {
  const t = useTranslations("finance.budgets");
  const [open, setOpen] = useState(false);
  const limited = categories.flatMap((category) => {
    const budget = budgets.find((one) => one.categoryId === category.id);

    return budget ? [{ category, budget }] : [];
  });
  const others = categories.filter(
    ({ id, kind, isHidden }) =>
      kind === "expense" &&
      !isHidden &&
      budgets.every((one) => one.categoryId !== id),
  );

  return (
    <Card title={t("title")}>
      {limited.length > 0 ? (
        <ul>
          {limited.map(({ category, budget }) => (
            <BudgetRow key={category.id} {...{ category, budget }} />
          ))}
        </ul>
      ) : (
        <p className="text-muted">{t("none")}</p>
      )}
      {others.length > 0 && (
        <div className="mt-3">
          <Button look="soft" icon="plus" onClick={() => setOpen(true)}>
            {t("add")}
          </Button>
          <Dialog title={t("add")} open={open} onOpenChange={setOpen}>
            <BudgetForm categories={others} onSaved={() => setOpen(false)} />
          </Dialog>
        </div>
      )}
    </Card>
  );
}

function BudgetRow({
  category,
  budget,
}: {
  category: Category;
  budget: Budget;
}) {
  const t = useTranslations("finance.budgets");
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListRow
        picture={<Tile {...findLook(category.name)} />}
        title={category.name}
        value={showCents(budget.cents)}
        onOpen={() => setOpen(true)}
      />
      <Dialog title={category.name} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-5">
          <BudgetForm
            categories={[category]}
            cents={budget.cents}
            onSaved={() => setOpen(false)}
          />
          <div>
            <ConfirmButton
              title={t("deleteTitle")}
              detail={t("deleteDetail")}
              onConfirm={() => deleteBudget(category.id)}
            >
              {t("delete")}
            </ConfirmButton>
          </div>
        </div>
      </Dialog>
    </>
  );
}

type BudgetFormProps = {
  /** What to choose from. With only one, there is nothing to choose. */
  categories: Category[];
  cents?: number;
  onSaved: () => void;
};

function BudgetForm({ categories, cents, onSaved }: BudgetFormProps) {
  const t = useTranslations("finance.budgets");
  const [category, setCategory] = useState(categories[0]?.id ?? "");
  const { problem, isPending, submit } = useSave(saveBudget, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {categories.length > 1 ? (
        <SelectField
          label={t("category")}
          name="category"
          options={categories.map(({ id, name }) => ({
            value: id,
            label: name,
          }))}
          value={category}
          onValueChange={setCategory}
        />
      ) : (
        <input type="hidden" name="category" value={category} />
      )}
      <MoneyField
        label={t("amount")}
        name="amount"
        required
        defaultCents={cents}
      />
      <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
      <Button type="submit" size="large" wide disabled={isPending}>
        {t("save")}
      </Button>
    </form>
  );
}
