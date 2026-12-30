"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/shared/components/button";
import { TextField } from "@/shared/components/text-field";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { readLine, type PastEntry, type ReadLine } from "../domain/read-line";

type OneLineProps = {
  choices: EntryChoices;
  past: PastEntry[];
  /** Fills in the form. It never saves. */
  onRead: (read: ReadLine, splitWith: string[]) => void;
};

/** One line such as "18,60 jantar com a Ana", and what the app understood. */
export function OneLine({ choices, past, onRead }: OneLineProps) {
  const t = useTranslations("finance.oneLine");
  const [line, setLine] = useState("");

  const people = choices.people.filter(({ isHidden }) => !isHidden);
  const categories = choices.categories.filter(({ isHidden }) => !isHidden);
  const read = readLine(line, { people, categories, past });
  const category = categories.find(({ id }) => id === read?.categoryId);
  const names = people
    .filter(({ id }) => read?.personIds.includes(id))
    .map(({ name }) => name);

  return (
    <form
      className="mb-6 flex flex-col gap-3 border-b border-line pb-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (read) onRead(read, []);
      }}
    >
      <TextField
        label={t("label")}
        placeholder={t("example")}
        autoComplete="off"
        maxLength={200}
        value={line}
        onValueChange={setLine}
      />
      <p role="status" className="text-sm text-muted empty:hidden">
        {read
          ? t("understood", {
              what: [showCents(read.cents), read.note, category?.name]
                .filter(Boolean)
                .join(", "),
            })
          : line.trim() !== "" && t("noAmount")}
      </p>
      {read && (
        <div className="flex flex-wrap gap-3">
          <Button type="submit" look="soft">
            {t("fill")}
          </Button>
          {names.length > 0 && read.kind === "expense" && (
            <Button look="outline" onClick={() => onRead(read, read.personIds)}>
              {t("split", { names: names.join(", ") })}
            </Button>
          )}
        </div>
      )}
    </form>
  );
}
