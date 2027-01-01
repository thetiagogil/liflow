import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card, CardPart } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ColumnNames } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showRecentDay } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import type { Account } from "../../accounts/domain/account";
import type { Category } from "../../categories/domain/category";
import type { EntryChoices } from "../domain/choices";
import { describeDay, groupByDay, type Entry } from "../domain/entry";
import { entriesHref, entryHref, type EntryFilters } from "../domain/filters";
import type { EntryTotals } from "../server/entries";
import { EntryPanel } from "./entry-panel";
import { EntryRow } from "./entry-row";
import { EntrySearch } from "./entry-search";

type EntriesPageProps = {
  entries: Entry[];
  totals: EntryTotals;
  filters: EntryFilters;
  /** How many were asked for, when it is more than at first. */
  show?: number;
  accounts: Account[];
  categories: Category[];
  /** Opens this page with more days, when there are more. */
  moreHref?: string;
  /** The entry that is open beside the list. */
  open?: { entry: Entry; choices: EntryChoices };
};

/** Movimentos: what did I spend? On a phone, an open entry is there alone. */
export function EntriesPage({
  entries,
  totals,
  filters,
  show,
  accounts,
  categories,
  moreHref,
  open,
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
    <div>
      <div className={open ? "@max-3xl:hidden" : ""}>
        <PageHeader
          title={t("entries.title")}
          actions={
            <Button look="soft" href="/finance/entries/categories">
              {t("categories.title")}
            </Button>
          }
        >
          {(entries.length > 0 || isFiltered) && (
            // The key starts the fields again when the filters are cleared.
            <EntrySearch
              key={entriesHref(filters)}
              {...{ filters, accounts, categories }}
            />
          )}
        </PageHeader>
      </div>
      <div
        className={
          open ? "@3xl:grid @3xl:grid-cols-[1fr_24rem] @3xl:gap-5" : ""
        }
      >
        <div className={open ? "min-w-0 @max-3xl:hidden" : ""}>
          <div role="status">
            {isFiltered && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <div>
                  <p className="font-medium">
                    {t("entries.found", { count: totals.found })}
                  </p>
                  {sums
                    .filter(({ cents }) => cents !== 0)
                    .map(({ kind, cents }) => (
                      <p key={kind} className="text-muted">
                        {t(`entries.sums.${kind}`, {
                          amount: showCents(cents),
                        })}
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
              detail={t(
                isFiltered ? "entries.noneDetail" : "entries.emptyDetail",
              )}
            />
          )}
          {entries.length > 0 && (
            <div className="@container">
              <Card title={t("entries.byDay")} quiet="always" hasParts>
                <ColumnNames
                  names={[
                    t("entries.one"),
                    t("entries.category"),
                    t("entries.account"),
                    t("entries.amount"),
                  ]}
                />
                {groupByDay(entries, Boolean(moreHref)).map((group) => (
                  <CardPart
                    key={group.day}
                    title={describeDay(
                      group.day,
                      showRecentDay(group.day),
                      tEntries,
                    )}
                    value={showChange(group.totalCents)}
                  >
                    <ul>
                      {group.entries.map((entry) => (
                        <EntryRow
                          key={entry.id}
                          entry={entry}
                          inColumns
                          href={entryHref(entry.id, filters, show)}
                          keepsPlace
                          isOpen={entry.id === open?.entry.id}
                        />
                      ))}
                    </ul>
                  </CardPart>
                ))}
              </Card>
              {moreHref && (
                <div className="mt-5 text-center">
                  <Button look="soft" href={moreHref}>
                    {t("entries.more")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
        {open && (
          <EntryPanel
            key={open.entry.id}
            {...open}
            listHref={entriesHref(filters, show)}
          />
        )}
      </div>
    </div>
  );
}
