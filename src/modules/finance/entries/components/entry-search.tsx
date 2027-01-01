"use client";

import { Fields } from "@/shared/components/fields";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { Dialog } from "@/shared/components/dialog";
import { FormActions } from "@/shared/components/form-actions";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import type { Account } from "../../accounts/domain/account";
import type { Category } from "../../categories/domain/category";
import { entryKinds } from "../domain/entry";
import {
  entriesHref,
  noCategory,
  readFilters,
  type EntryFilters,
} from "../domain/filters";

type EntrySearchProps = {
  filters: EntryFilters;
  accounts: Account[];
  categories: Category[];
};

/** Looks for words, and opens the window with the other filters. */
export function EntrySearch({
  filters,
  accounts,
  categories,
}: EntrySearchProps) {
  const t = useTranslations("finance.entries");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { words, ...others } = filters;
  const count = Object.keys(others).length;

  /** Keeps the filters that this form doesn't have. */
  function search(form: HTMLFormElement, kept: EntryFilters) {
    const typed = Object.fromEntries(new FormData(form));
    router.push(entriesHref(readFilters({ ...kept, ...typed })));
  }

  return (
    <div className="flex items-center gap-3 @3xl:max-w-xl">
      <form
        role="search"
        className="min-w-0 flex-1"
        onSubmit={(event) => {
          event.preventDefault();
          search(event.currentTarget, others);
        }}
      >
        <TextField
          label={t("search")}
          hideLabel
          placeholder={t("search")}
          button={
            <Button type="submit" look="plain" icon="search" iconOnly>
              {t("search")}
            </Button>
          }
          name="words"
          type="search"
          autoComplete="off"
          maxLength={100}
          defaultValue={words}
        />
      </form>
      <Button
        look={count > 0 ? "main" : "soft"}
        icon="filter"
        iconOnly
        onClick={() => setOpen(true)}
      >
        {t("filters", { count })}
      </Button>
      <Dialog
        title={t("filters", { count: 0 })}
        open={open}
        onOpenChange={setOpen}
      >
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            search(event.currentTarget, { words });
            setOpen(false);
          }}
        >
          <FilterFields {...{ filters, accounts, categories }} />
          <FormActions>
            <Button type="submit" size="large" wide>
              {t("showResults")}
            </Button>
          </FormActions>
        </form>
      </Dialog>
    </div>
  );
}

function FilterFields({ filters, accounts, categories }: EntrySearchProps) {
  const t = useTranslations("finance.entries");
  const [kind, setKind] = useState<string>(filters.kind ?? "");
  const [category, setCategory] = useState(filters.category ?? "");
  const [account, setAccount] = useState(filters.account ?? "");

  return (
    <>
      <Fields>
        <SelectField
          label={t("kind")}
          name="kind"
          options={[
            { value: "", label: t("allKinds") },
            ...entryKinds.map((value) => ({
              value,
              label: t(`kinds.${value}`),
            })),
          ]}
          value={kind}
          onValueChange={(next) => {
            setKind(next);
            setCategory("");
          }}
        />
        {["", "expense", "income"].includes(kind) && (
          <SelectField
            label={t("category")}
            name="category"
            options={[
              { value: "", label: t("allCategories") },
              { value: noCategory, label: t("noCategory") },
              ...categories
                .filter((one) => kind === "" || one.kind === kind)
                .map(({ id, name }) => ({ value: id, label: name })),
            ]}
            value={category}
            onValueChange={setCategory}
          />
        )}
        <SelectField
          label={t("account")}
          name="account"
          options={[
            { value: "", label: t("allAccounts") },
            ...accounts.map(({ id, name }) => ({ value: id, label: name })),
          ]}
          value={account}
          onValueChange={setAccount}
        />
      </Fields>
      <Fields short>
        <TextField
          label={t("fromDay")}
          name="from"
          type="date"
          defaultValue={filters.from}
        />
        <TextField
          label={t("toDay")}
          name="to"
          type="date"
          defaultValue={filters.to}
        />
      </Fields>
    </>
  );
}
