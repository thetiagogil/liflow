import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { ListRow } from "@/shared/components/list-row";
import { showCents } from "@/shared/utils/money";
import type { EntryChoices } from "../../entries/domain/choices";
import { PaybackButton } from "./payback-button";

type DebtsCardProps = {
  choices: EntryChoices;
  /** Only what is inside a trip: its id, and what each person owes in it. */
  trip?: { id: string; debts: Map<string, number> };
};

/** "Quem deve o quê": everyone with something to settle. */
export function DebtsCard({ choices, trip }: DebtsCardProps) {
  const t = useTranslations("finance.debts");
  const people = trip
    ? choices.people
        .filter(({ id }) => trip.debts.has(id))
        .map((one) => ({ ...one, balanceCents: trip.debts.get(one.id) ?? 0 }))
    : choices.people;
  const debts = people.filter(({ balanceCents }) => balanceCents !== 0);
  const hasAccount = choices.accounts.some(({ isArchived }) => !isArchived);

  if (people.length === 0) return null;

  return (
    <Card
      title={t(trip ? "inTrip" : "title")}
      href={trip ? undefined : "/finance/people"}
    >
      {debts.length > 0 ? (
        <ul>
          {debts.map((person) => (
            <ListRow
              key={person.id}
              title={person.name}
              detail={t(person.balanceCents > 0 ? "owesYou" : "youOwe", {
                amount: showCents(Math.abs(person.balanceCents)),
              })}
              action={
                hasAccount && (
                  <PaybackButton
                    person={person}
                    choices={choices}
                    tripId={trip?.id}
                  />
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
