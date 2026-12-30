import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
import { showChange } from "@/shared/utils/money";
import {
  describeEntry,
  groupByDay,
  signedCents,
  type Entry,
} from "../domain/entry";

type EntriesPageProps = {
  entries: Entry[];
  /** Opens this page with more days, when there are more. */
  moreHref?: string;
};

/** Movimentos: what did I spend? */
export function EntriesPage({ entries, moreHref }: EntriesPageProps) {
  const t = useTranslations("finance");

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={t("entries.title")}
        actions={
          <Button look="outline" href="/finance/entries/categories">
            {t("categories.title")}
          </Button>
        }
      />
      {entries.length === 0 && (
        <EmptyMessage
          boxed
          title={t("entries.emptyTitle")}
          detail={t("entries.emptyDetail")}
        />
      )}
      <div className="flex flex-col gap-8">
        {groupByDay(entries, Boolean(moreHref)).map((group) => (
          <Card
            key={group.day}
            title={showDay(group.day)}
            value={showChange(group.totalCents)}
          >
            <ul>
              {group.entries.map((entry) => (
                <ListRow
                  key={entry.id}
                  {...describeEntry(entry, t(`entries.kinds.${entry.kind}`))}
                  value={showChange(signedCents(entry))}
                  href={`/finance/entries/${entry.id}`}
                />
              ))}
            </ul>
          </Card>
        ))}
        {moreHref && (
          <div className="text-center">
            <Button look="soft" href={moreHref}>
              {t("entries.more")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
