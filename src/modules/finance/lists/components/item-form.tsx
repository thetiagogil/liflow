"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Dialog } from "@/shared/components/dialog";
import { FormError } from "@/shared/components/form-error";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { useSave } from "@/shared/utils/use-save";
import { NewPerson } from "../../people/components/new-person";
import type { Person } from "../../people/domain/person";
import { deleteItem, saveItem } from "../actions/lists";
import type { List, ListItem } from "../domain/list";

type AddItemProps = { list: List; people: Person[] };

/** The button that adds something to a list, and its window. */
export function AddItem({ list, people }: AddItemProps) {
  const t = useTranslations("finance.lists");
  const [open, setOpen] = useState(false);
  const title = t(`addItem.${list.kind === "gifts" ? "gifts" : "general"}`);

  return (
    <>
      <Button look="soft" icon="plus" onClick={() => setOpen(true)}>
        {title}
      </Button>
      <Dialog title={title} open={open} onOpenChange={setOpen}>
        <ItemForm {...{ list, people }} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

type ItemFormProps = AddItemProps & {
  /** What to change. Without it, the form adds something. */
  item?: ListItem;
  onSaved: () => void;
};

export function ItemForm({ list, people, item, onSaved }: ItemFormProps) {
  const t = useTranslations("finance.lists");
  const [name, setName] = useState(item?.name ?? "");
  const [person, setPerson] = useState(item?.personId ?? "");
  const { problem, isPending, submit } = useSave(saveItem, onSaved);

  const visible = people.filter(
    ({ id, isHidden }) => !isHidden || id === person,
  );

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <input type="hidden" name="list" value={list.id} />
        {item && <input type="hidden" name="id" value={item.id} />}
        <TextField
          label={t("itemName")}
          name="name"
          autoComplete="off"
          maxLength={100}
          required
          value={name}
          onValueChange={setName}
        />
        {list.kind === "gifts" && (
          <div>
            {visible.length > 0 && (
              <SelectField
                label={t("for")}
                name="person"
                required
                options={[
                  { value: "", label: t("choosePerson") },
                  ...visible.map((one) => ({ value: one.id, label: one.name })),
                ]}
                value={person}
                onValueChange={setPerson}
              />
            )}
            <NewPerson isFirst={visible.length === 0} onAdded={setPerson} />
          </div>
        )}
        <MoneyField
          label={t("plannedCost")}
          name="planned"
          defaultCents={item?.plannedCents ?? undefined}
        />
        {item?.isDone && !item.entryId && (
          <MoneyField
            label={t("realCost")}
            name="real"
            defaultCents={item.realCents ?? undefined}
          />
        )}
        <FormError>{problem ? t(`problems.${problem}`) : undefined}</FormError>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </form>
      {item && (
        <div className="flex flex-wrap gap-3">
          {item.entryId && (
            <Button look="outline" href={`/finance/entries/${item.entryId}`}>
              {t("openEntry")}
            </Button>
          )}
          <ConfirmButton
            title={t("deleteItemTitle")}
            detail={t("deleteItemDetail")}
            onConfirm={() => deleteItem(item.id)}
          >
            {t("delete")}
          </ConfirmButton>
        </div>
      )}
    </div>
  );
}
