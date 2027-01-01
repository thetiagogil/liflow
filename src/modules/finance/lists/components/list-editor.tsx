"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { ChoiceField } from "@/shared/components/choice-field";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { MoneyField } from "@/shared/components/money-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { today } from "@/shared/utils/date";
import { useSave } from "@/shared/utils/use-save";
import { saveList } from "../actions/lists";
import { listKinds, type List } from "../domain/list";

/** The button that adds a list, or changes this one, and its window. */
export function ListEditor({ list }: { list?: List }) {
  const t = useTranslations("finance.lists");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        look={list ? "soft" : "main"}
        icon={list ? undefined : "plus"}
        onClick={() => setOpen(true)}
      >
        {t(list ? "edit" : "add")}
      </Button>
      <Dialog
        title={t(list ? "editTitle" : "addTitle")}
        open={open}
        onOpenChange={setOpen}
      >
        <ListForm list={list} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function ListForm({ list, onSaved }: { list?: List; onSaved: () => void }) {
  const t = useTranslations("finance.lists");
  const thisYear = Number(today().slice(0, 4));
  const [kind, setKind] = useState<string>(list?.kind ?? "general");
  const [name, setName] = useState(list?.name ?? "");
  const [year, setYear] = useState(String(list?.year ?? thisYear));
  const [day, setDay] = useState(list?.day ?? "");
  const [lastDay, setLastDay] = useState(list?.trip?.lastDay ?? "");
  const { problem, isPending, submit } = useSave(saveList, onSaved);

  const years = new Set([thisYear, thisYear + 1, list?.year ?? thisYear]);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {list ? (
        <>
          <input type="hidden" name="id" value={list.id} />
          <input type="hidden" name="kind" value={kind} />
        </>
      ) : (
        <ChoiceField
          label={t("kind")}
          name="kind"
          options={listKinds.map((value) => ({
            value,
            label: t(`kinds.${value}`),
          }))}
          value={kind}
          onValueChange={setKind}
        />
      )}
      <Fields>
        {kind === "gifts" ? (
          <SelectField
            label={t("year")}
            name="year"
            options={[...years].sort().map((one) => ({
              value: String(one),
              label: String(one),
            }))}
            value={year}
            onValueChange={setYear}
          />
        ) : (
          <TextField
            label={t("name")}
            name="name"
            autoComplete="off"
            maxLength={60}
            required
            value={name}
            onValueChange={setName}
          />
        )}
        {kind === "trip" ? (
          <>
            <TextField
              label={t("firstDay")}
              name="day"
              type="date"
              required
              value={day}
              onValueChange={setDay}
            />
            <TextField
              label={t("lastDay")}
              name="lastDay"
              type="date"
              required
              value={lastDay}
              onValueChange={setLastDay}
            />

            <MoneyField
              label={t("budget")}
              name="budget"
              defaultCents={list?.trip?.budgetCents ?? undefined}
            />
          </>
        ) : (
          <TextField
            label={t("day")}
            name="day"
            type="date"
            value={day}
            onValueChange={setDay}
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
