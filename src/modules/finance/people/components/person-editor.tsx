"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { ListRow } from "@/shared/components/list-row";
import { TextField } from "@/shared/components/text-field";
import { useSave } from "@/shared/utils/use-save";
import { savePerson } from "../actions/people";
import type { Person } from "../domain/person";

/** The button that adds a person, and its window. */
export function AddPerson() {
  const t = useTranslations("finance.people");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        {t("add")}
      </Button>
      <Dialog title={t("add")} open={open} onOpenChange={setOpen}>
        <PersonForm onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

/** A person in the list. It opens the window that changes them. */
export function PersonRow({ person }: { person: Person }) {
  const t = useTranslations("finance.people");
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListRow
        title={person.name}
        detail={person.isHidden ? t("hidden") : undefined}
        onOpen={() => setOpen(true)}
      />
      <Dialog title={t("edit")} open={open} onOpenChange={setOpen}>
        <PersonForm person={person} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function PersonForm({
  person,
  onSaved,
}: {
  person?: Person;
  onSaved: () => void;
}) {
  const t = useTranslations("finance.people");
  const [name, setName] = useState(person?.name ?? "");
  const [isHidden, setIsHidden] = useState(person?.isHidden ?? false);
  const { problem, isPending, submit } = useSave(savePerson, onSaved);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {person && <input type="hidden" name="id" value={person.id} />}
      <Fields>
        <TextField
          label={t("name")}
          name="name"
          autoComplete="off"
          maxLength={40}
          required
          value={name}
          onValueChange={setName}
        />
        {person && (
          <CheckboxField
            label={t("hide")}
            name="isHidden"
            checked={isHidden}
            onCheckedChange={setIsHidden}
          />
        )}
      </Fields>
      <FormActions error={problem ? t(`problems.${problem}`) : undefined}>
        <Button type="submit" size="large" wide disabled={isPending}>
          {t("save")}
        </Button>
      </FormActions>
    </form>
  );
}
