"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { ChoiceField } from "@/shared/components/choice-field";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { ListRow } from "@/shared/components/list-row";
import { Tile } from "@/shared/components/tile";
import { TextField } from "@/shared/components/text-field";
import { useSaveWithUndo } from "@/shared/utils/use-save";
import { saveCategory } from "../actions/categories";
import { findLook } from "../domain/look";
import { categoryKinds, type Category } from "../domain/category";

/** The button that adds a category, and its window. */
export function AddCategory() {
  const t = useTranslations("finance.categories");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("add")} open={open} onOpenChange={setOpen}>
        <CategoryForm onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

/** A category in the list. It opens the window that changes it. */
export function CategoryRow({ category }: { category: Category }) {
  const t = useTranslations("finance.categories");
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListRow
        picture={<Tile {...findLook(category.name)} />}
        title={category.name}
        detail={category.isHidden ? t("hidden") : undefined}
        onOpen={() => setOpen(true)}
      />
      <Dialog title={t("edit")} open={open} onOpenChange={setOpen}>
        <CategoryForm category={category} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function CategoryForm({
  category,
  onSaved,
}: {
  category?: Category;
  onSaved: () => void;
}) {
  const t = useTranslations("finance.categories");
  const [name, setName] = useState(category?.name ?? "");
  const [kind, setKind] = useState<string>(category?.kind ?? "expense");
  const [isHidden, setIsHidden] = useState(category?.isHidden ?? false);
  const { problem, isPending, submit } = useSaveWithUndo(saveCategory, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {category && <input type="hidden" name="id" value={category.id} />}
      <TextField
        label={t("name")}
        name="name"
        autoComplete="off"
        maxLength={40}
        required
        value={name}
        onValueChange={setName}
      />
      {category ? (
        <>
          <input type="hidden" name="kind" value={kind} />
          <CheckboxField
            label={t("hide")}
            name="isHidden"
            checked={isHidden}
            onCheckedChange={setIsHidden}
          />
        </>
      ) : (
        <ChoiceField
          label={t("kind")}
          name="kind"
          options={categoryKinds.map((value) => ({
            value,
            label: t(`kinds.${value}`),
          }))}
          value={kind}
          onValueChange={setKind}
        />
      )}
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
