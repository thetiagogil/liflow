import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import type { Person } from "../domain/person";
import { AddPerson, PersonRow } from "./person-editor";

/** The names someone shares with. */
export function PeoplePage({ people }: { people: Person[] }) {
  const t = useTranslations("finance");

  return (
    <div className="max-w-2xl">
      <PageHeader
        back={{ label: t("summary.title"), href: "/finance" }}
        title={t("people.title")}
        actions={<AddPerson />}
      />
      {people.length > 0 ? (
        <Card title={t("people.sharedWith")}>
          <ul>
            {people.map((person) => (
              <PersonRow key={person.id} person={person} />
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyMessage
          boxed
          title={t("people.emptyTitle")}
          detail={t("people.emptyDetail")}
        />
      )}
    </div>
  );
}
