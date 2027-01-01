import { useTranslations } from "next-intl";
import { MoneyField } from "@/shared/components/money-field";
import { TextField } from "@/shared/components/text-field";
import { centsToText } from "@/shared/utils/money";
import type { Goal } from "../domain/goal";

type AmountFieldProps = {
  kind: Goal["kind"];
  label: string;
  name: string;
  hint?: string;
  /** The amount at the start, in hundredths. */
  first?: number;
};

/** An amount of a goal: euros, or a number of something else. */
export function AmountField({ kind, first, ...field }: AmountFieldProps) {
  const t = useTranslations("goals");
  if (kind === "money") {
    return <MoneyField {...field} required defaultCents={first} />;
  }

  return (
    <TextField
      {...field}
      required
      inputMode="decimal"
      autoComplete="off"
      placeholder={t("numberExample")}
      defaultValue={
        first === undefined ? "" : centsToText(first).replace(/,?0+$/, "")
      }
    />
  );
}
