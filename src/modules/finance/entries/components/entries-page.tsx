import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showDay } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import type { Account } from "../../accounts/domain/account";
import type { Category } from "../../categories/domain/category";
import { describeEntry, groupByDay, type Entry } from "../domain/entry";
import { entriesHref, type EntryFilters } from "../domain/filters";
import type { EntryTotals } from "../server/entries";
import { EntrySearch } from "./entry-search";

type EntriesPageProps = {
  entries: Entry[];
  totals: EntryTotals;
  filters: EntryFilters;
  accounts: Account[];
  categories: Category[];
  /** Opens this page with more days, when there are more. */
  moreHref?: string;
};

/** Movimentos: what did I spend? */
export function EntriesPage({
  entries,
  totals,
  filters,
  accounts,
  categories,
  moreHref,
}: EntriesPageProps) {
  const t = useTranslations("finance");
  const tEntries = useTranslations("finance.entries");

  const isFiltered = Object.keys(filters).length > 0;
  const sums = [
    { kind: "spent", cents: totals.spentCents },
    { kind: "received", cents: totals.receivedCents },
    { kind: "moved", cents: totals.movedCents },
    { kind: "gained", cents: totals.gainedCents },
  ] as const;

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
      {(entries.length > 0 || isFiltered) && (
        <div className="mb-8">
          {/* The key starts the fields again when the filters are cleared. */}
          <EntrySearch
            key={entriesHref(filters)}
            {...{ filters, accounts, categories }}
          />
        </div>
      )}
      <div role="status">
        {isFiltered && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div>
              <p className="font-semibold">
                {t("entries.found", { count: totals.found })}
              </p>
              {sums
                .filter(({ cents }) => cents !== 0)
                .map(({ kind, cents }) => (
                  <p key={kind} className="text-muted">
                    {t(`entries.sums.${kind}`, { amount: showCents(cents) })}
                  </p>
                ))}
            </div>
            <Button look="plain" href="/finance/entries">
              {t("entries.clear")}
            </Button>
          </div>
        )}
      </div>
      {entries.length === 0 && (
        <EmptyMessage
          boxed
          title={t(isFiltered ? "entries.noneTitle" : "entries.emptyTitle")}
          detail={t(isFiltered ? "entries.noneDetail" : "entries.emptyDetail")}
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
                  {...describeEntry(entry, tEntries)}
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
