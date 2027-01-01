"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/shared/components/button";
import { TextField } from "@/shared/components/text-field";
import { addPerson } from "../actions/people";

type NewPersonProps = {
  onAdded: (id: string) => void;
  /** There is nobody to choose yet, so the field shows at once. */
  isFirst: boolean;
};

/** Adds a name without leaving the form it is in. */
export function NewPerson({ onAdded, isFirst }: NewPersonProps) {
  const t = useTranslations("finance.people");
  const [isOpen, setIsOpen] = useState(isFirst);
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<"name" | "sameName" | "unavailable">();
  const [isPending, startTransition] = useTransition();

  function add() {
    startTransition(async () => {
      const result = await addPerson(name).catch(() => "unavailable" as const);
      startTransition(() => {
        if (typeof result === "string") return setProblem(result);
        setProblem(undefined);
        setName("");
        setIsOpen(false);
        onAdded(result.id);
      });
    });
  }

  if (!isOpen) {
    return (
      <Button look="plain" icon="plus" onClick={() => setIsOpen(true)}>
        {t("another")}
      </Button>
    );
  }

  return (
    <div
      className="flex items-end gap-3"
      onKeyDown={(event) => {
        // Enter adds the name. It doesn't save the form.
        if (event.key !== "Enter") return;
        event.preventDefault();
        add();
      }}
    >
      <div className="min-w-0 flex-1">
        <TextField
          label={t("name")}
          layout="above"
          autoComplete="off"
          maxLength={40}
          value={name}
          onValueChange={setName}
          error={problem && t(`problems.${problem}`)}
        />
      </div>
      <Button look="soft" disabled={isPending} onClick={add}>
        {t("join")}
      </Button>
    </div>
  );
}
