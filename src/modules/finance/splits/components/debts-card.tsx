import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { ListRow } from "@/shared/components/list-row";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { PaybackButton } from "./payback-button";

/** "Quem deve o quê": everyone with something to settle. */
export function DebtsCard({ choices }: { choices: EntryChoices }) {
  const t = useTranslations("finance.debts");
  const debts = choices.people.filter(({ balanceCents }) => balanceCents !== 0);
  const hasAccount = choices.accounts.some(({ isArchived }) => !isArchived);

  if (choices.people.length === 0) return null;

  return (
    <Card title={t("title")} href="/finance/people">
      {debts.length > 0 ? (
        <ul>
          {debts.map((person) => (
            <ListRow
              key={person.id}
              title={person.name}
              detail={person.balanceCents > 0 ? t("owesYou") : t("youOwe")}
              value={showCents(Math.abs(person.balanceCents))}
              action={
                hasAccount && (
                  <PaybackButton person={person} choices={choices} />
                )
              }
            />
          ))}
        </ul>
      ) : (
        <p className="text-muted">{t("settled")}</p>
      )}
    </Card>
  );
}
