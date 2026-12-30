"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { CheckboxField } from "@/shared/components/checkbox-field";
import { SelectField } from "@/shared/components/select-field";
import { TextField } from "@/shared/components/text-field";
import { centsToText, showCents } from "@/shared/utils/money";
import type { Person } from "../../people/domain/person";
import {
  divide,
  isEqualSplit,
  readSplit,
  splitMethods,
  type SplitMethod,
} from "../domain/split";
import { NewPerson } from "../../people/components/new-person";

type SplitFieldsProps = {
  /** The whole expense, or null while it isn't an amount. */
  cents: number | null;
  people: Person[];
  /** The parts of the others, when the expense already has them. */
  saved?: { personId: string; cents: number }[];
  /** Who comes chosen in a new expense. */
  startWith?: string[];
  /** Who paid. Empty when it was the person of the app. */
  payer: string;
  onPayerChange: (personId: string) => void;
};

/** "Dividir": who shares an expense, who paid it, and how it is divided. */
export function SplitFields({
  cents,
  people,
  saved = [],
  startWith = [],
  payer,
  onPayerChange,
}: SplitFieldsProps) {
  const t = useTranslations("finance.splits");
  const [isOn, setIsOn] = useState(
    saved.length > 0 || startWith.length > 0 || payer !== "",
  );
  // Who paid is always one of them, also when no part is theirs.
  const [chosen, setChosen] = useState<string[]>([
    ...new Set(
      saved.map(({ personId }) => personId).concat(startWith, payer || []),
    ),
  ]);
  const [method, setMethod] = useState<SplitMethod>(() => {
    if (startWith.length > 0) return "equal";
    const parts = chosen.map((id) => ({
      cents: saved.find(({ personId }) => personId === id)?.cents ?? 0,
    }));

    return isEqualSplit(cents ?? 0, parts) ? "equal" : "exact";
  });
  const [texts, setTexts] = useState<Record<string, string>>(
    Object.fromEntries(
      saved.map((share) => [share.personId, centsToText(share.cents)]),
    ),
  );
  const [ownText, setOwnText] = useState("");

  const visible = people.filter(
    ({ id, isHidden }) => !isHidden || chosen.includes(id),
  );
  const others = visible.filter(({ id }) => chosen.includes(id));
  const split = readSplit(
    method,
    others.map(({ id }) => ({ person: id, text: texts[id] ?? "" })),
    ownText,
  );
  const parts = split && cents !== null ? divide(cents, split) : null;

  function changeMethod(next: string) {
    setMethod(next as SplitMethod);
    // "50" means something else in each way of dividing.
    setTexts({});
    setOwnText("");
  }

  function choose(id: string, isChosen: boolean) {
    setChosen((now) =>
      isChosen ? [...now, id] : now.filter((one) => one !== id),
    );
    if (!isChosen && payer === id) onPayerChange("");
  }

  return (
    <div className="flex flex-col gap-4">
      <CheckboxField
        label={t("divide")}
        name="isSplit"
        checked={isOn}
        onCheckedChange={(next) => {
          setIsOn(next);
          if (!next) onPayerChange("");
        }}
      />
      {isOn && (
        <>
          <fieldset>
            <legend className="mb-1 text-sm font-semibold">{t("with")}</legend>
            <div className="flex flex-wrap gap-x-6">
              {visible.map(({ id, name }) => (
                <CheckboxField
                  key={id}
                  label={name}
                  name="with"
                  checked={chosen.includes(id)}
                  onCheckedChange={(next) => choose(id, next)}
                />
              ))}
            </div>
            <NewPerson
              onAdded={(id) => choose(id, true)}
              isFirst={visible.length === 0}
            />
          </fieldset>
          {others.length > 0 && (
            <>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-5">
                <SelectField
                  label={t("payer")}
                  options={[
                    { value: "", label: t("me") },
                    ...others.map(({ id, name }) => ({
                      value: id,
                      label: name,
                    })),
                  ]}
                  value={payer}
                  onValueChange={onPayerChange}
                />
                <SelectField
                  label={t("method")}
                  options={splitMethods.map((value) => ({
                    value,
                    label: t(`methods.${value}`),
                  }))}
                  value={method}
                  onValueChange={changeMethod}
                />
              </div>
              {method !== "equal" && (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-5">
                  {others.map(({ id, name }) => (
                    <TextField
                      key={id}
                      label={name}
                      inputMode={method === "shares" ? "numeric" : "decimal"}
                      autoComplete="off"
                      placeholder={method === "shares" ? "1" : "0,00"}
                      suffix={{ exact: "€", percent: "%", shares: "" }[method]}
                      value={texts[id] ?? ""}
                      onValueChange={(text) =>
                        setTexts((now) => ({ ...now, [id]: text }))
                      }
                    />
                  ))}
                  {method === "shares" && (
                    <TextField
                      label={t("me")}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="1"
                      value={ownText}
                      onValueChange={setOwnText}
                    />
                  )}
                </div>
              )}
              <div role="status">
                {cents !== null && (
                  <>
                    <p className="font-semibold">
                      {parts
                        ? t("own", { amount: showCents(parts.ownCents) })
                        : t("wrong")}
                    </p>
                    {parts?.others.map((part) => (
                      <p key={part.person} className="text-muted">
                        {t("other", {
                          name:
                            others.find(({ id }) => id === part.person)?.name ??
                            "",
                          amount: showCents(part.cents),
                        })}
                      </p>
                    ))}
                  </>
                )}
              </div>
              {/* Without a right split, the form says so and saves nothing. */}
              <input
                type="hidden"
                name="split"
                value={split && parts ? JSON.stringify(split) : "wrong"}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
